import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { Platform } from 'react-native';
import Purchases, {
  CustomerInfo,
  PurchasesOffering,
  PurchasesPackage,
} from 'react-native-purchases';
import { generateAndStoreUserID, retrieveUserID } from '../utils/Helpers';

const APIKeys = {
  apple: 'appl_WxVhfMjEgoYreUEDgFkGqFYXIDA',
  google: 'goog_fmogIsrfVoBkUNdNadSSmxTaIup',
};

interface UserState {
  cookies: number;
  items: any[];
  pro: boolean;
}

interface RevenueCatContextType {
  purchasePackage: (
    pack: PurchasesPackage,
  ) => Promise<{ success: boolean; error?: string }>;
  restorePermissions: () => Promise<CustomerInfo>;
  user: UserState;
  packages: PurchasesPackage[];
  customerInfo: CustomerInfo | null;
  offerings: PurchasesOffering | null;
  isPurchasing: boolean; // Separate loading state for purchasing
  isRestoring: boolean; // Separate loading state for restoring
}

const RevenueCatContext = createContext<RevenueCatContextType | null>(null);

// Custom hook to use the context
export const useRevenueCat = (): RevenueCatContextType => {
  const context = useContext(RevenueCatContext);
  if (!context) {
    throw new Error('useRevenueCat must be used within RevenueCatProvider');
  }
  return context;
};

interface RevenueCatProviderProps {
  children: ReactNode;
}

export const RevenueCatProvider: React.FC<RevenueCatProviderProps> = ({
  children,
}) => {
  const [user, setUser] = useState<UserState>({
    cookies: 0,
    items: [],
    pro: false,
  });
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [offerings, setOfferings] = useState<PurchasesOffering | null>(null);
  const [isPurchasing, setIsPurchasing] = useState(false); // New state for purchase loading
  const [isRestoring, setIsRestoring] = useState(false); // New state for restore loading

  useEffect(() => {
    const setupPurchases = async () => {
      let appUserID = await retrieveUserID();

      if (!appUserID) {
        appUserID = await generateAndStoreUserID();
      }

      try {
        if (Platform.OS === 'ios') {
          Purchases.configure({ apiKey: APIKeys.apple, appUserID: appUserID });
        } else if (Platform.OS === 'android') {
          Purchases.configure({ apiKey: APIKeys.google, appUserID: appUserID });
        }

        Purchases.setDebugLogsEnabled(true);

        const fetchedOfferings = await Purchases.getOfferings();
        setOfferings(fetchedOfferings.current ?? null);

        const allPackages: PurchasesPackage[] = [];
        Object.values(fetchedOfferings.all).forEach(offering => {
          if (offering.availablePackages) {
            allPackages.push(...offering.availablePackages);
          }
        });
        setPackages(allPackages);

        const info = await Purchases.getCustomerInfo();
        // console.log(info, 'CUSTOMER INFO');

        setCustomerInfo(info);
        updateUserState(info);
      } catch (error) {
        console.error('Error setting up purchases:', error);
      }
    };

    setupPurchases();
  }, []);

  const updateUserState = (customerInfo: CustomerInfo) => {
    const pro = customerInfo.entitlements.active['Pro'] !== undefined;
    const cookies = pro ? 100 : 10;
    setUser(prev => ({ ...prev, pro, cookies }));
  };

  const purchasePackage = async (
    pack: PurchasesPackage,
  ): Promise<{ success: boolean; error?: string }> => {
    setIsPurchasing(true); // Start purchase loading
    try {
      const purchaseInfo = await Purchases.purchasePackage(pack);

      setCustomerInfo(purchaseInfo.customerInfo);
      updateUserState(purchaseInfo.customerInfo);
      return { success: true };
    } catch (error: any) {
      if (error.userCancelled) {
        return { success: false, error: 'Purchase was cancelled' };
      }
      if (error.code === 'InvalidReceiptError') {
        return {
          success: false,
          error: 'There was a problem with the App Store. Please try again.',
        };
      }
      console.error('Purchase failed with error:', {
        code: error.code,
        message: error.message,
        underlyingError: error.underlyingErrorMessage,
      });
      return {
        success: false,
        error: 'Unable to complete purchase. Please try again later.',
      };
    } finally {
      setIsPurchasing(false); // Stop purchase loading
    }
  };

  const restorePermissions = async (): Promise<CustomerInfo> => {
    setIsRestoring(true); // Start restore loading
    try {
      const restoredInfo = await Purchases.restorePurchases();
      setCustomerInfo(restoredInfo);
      updateUserState(restoredInfo);
      return restoredInfo;
    } catch (error) {
      console.error('Error restoring transactions:', error);
      throw error;
    } finally {
      setIsRestoring(false); // Stop restore loading
    }
  };

  return (
    <RevenueCatContext.Provider
      value={{
        purchasePackage,
        restorePermissions,
        user,
        packages,
        customerInfo,
        offerings,
        isPurchasing,
        isRestoring,
      }}
    >
      {children}
    </RevenueCatContext.Provider>
  );
};
