import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import NetInfo from '@react-native-community/netinfo';
import { View, TouchableOpacity, Image, StyleSheet, Modal } from 'react-native';
import COLORS from '../utils/Colors';
import { CustomText } from '../components/CustomText';
import { verticalScale, horizontalScale } from '../utils/Metrics';
import PrimaryButton from '../components/PrimaryButton';

interface NetworkContextType {
  isConnected: boolean;
  checkConnection: () => void;
}

const NetworkContext = createContext<NetworkContextType | null>(null);

export const useNetwork = (): NetworkContextType => {
  const context = useContext(NetworkContext);
  if (!context)
    throw new Error('useNetwork must be used within NetworkProvider');
  return context;
};

interface NetworkProviderProps {
  children: ReactNode;
}

export const NetworkProvider: React.FC<NetworkProviderProps> = ({
  children,
}) => {
  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [checking, setChecking] = useState(false);

  const closeModal = () => setIsVisible(false);

  const checkConnection = async () => {
    setChecking(true);
    try {
      const state = await NetInfo.fetch();
      const connected = state.isConnected ?? false;
      setIsConnected(connected);
      setIsVisible(!connected);
    } catch (error) {
      console.error('Error checking network status:', error);
      setIsConnected(false);
      setIsVisible(true);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const connected = state.isConnected ?? false;
      setIsConnected(connected);
      setIsVisible(!connected);
    });
    checkConnection();
    return () => unsubscribe();
  }, []);

  return (
    <NetworkContext.Provider value={{ isConnected, checkConnection }}>
      {children}

      {/* Internet Connection Modal */}
      <Modal
        visible={isVisible}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <TouchableOpacity
          activeOpacity={1}
          style={styles.overlay}
          onPress={closeModal} // close when tapped outside
        >
          <View
            style={styles.modalContainer}
            onStartShouldSetResponder={() => true} // prevent modal from closing when tapped inside
          >
            <Image
              source={{
                uri: 'https://cdn-icons-png.flaticon.com/512/2748/2748558.png',
              }}
              style={styles.image}
            />
            <CustomText
              fontFamily="interBold"
              fontSize={20}
              color={COLORS.white}
              style={{ marginBottom: verticalScale(10) }}
            >
              No Internet Connection
            </CustomText>
            <CustomText
              fontFamily="interMedium"
              fontSize={15}
              color={COLORS.subtitle}
              style={{ marginBottom: verticalScale(20), textAlign: 'center' }}
            >
              Please check your network settings and try again.
            </CustomText>
            <PrimaryButton
              title={checking ? 'Checking...' : 'Try Again'}
              onPress={checkConnection}
              style={{
                width: '100%',
                borderRadius: 50,
              }}
              bgColor={[COLORS.linearPink, COLORS.pink]}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </NetworkContext.Provider>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(10),
  },
  modalContainer: {
    width: '85%',
    backgroundColor: COLORS.modalInner,
    borderRadius: 12,
    padding: verticalScale(20),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.linearVoilet,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  image: {
    width: 80,
    height: 80,
    marginBottom: verticalScale(15),
  },
  retryButton: {
    backgroundColor: COLORS.linearVoilet,
    borderRadius: 12,
    paddingVertical: verticalScale(10),
    paddingHorizontal: horizontalScale(25),
  },
});
