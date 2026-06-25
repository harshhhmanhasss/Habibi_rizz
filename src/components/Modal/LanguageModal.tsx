import { t } from 'i18next';
import React, { Dispatch, SetStateAction } from 'react';
import {
  FlatList,
  Modal,
  StyleSheet,
  TouchableOpacity,
  View
} from 'react-native';
import { useAppSelector } from '../../redux/store';
import { LanguageOption } from '../../typings/type';
import COLORS from '../../utils/Colors';
import { horizontalScale, verticalScale } from '../../utils/Metrics';
import { languageOptions } from '../../utils/Seeds';
import { CustomText } from '../CustomText';

interface LanguageModalProps {
  isVisible: boolean;
  setIsVisible: Dispatch<SetStateAction<boolean>>;
  onSelect: (item: LanguageOption) => void;
}

const LanguageModal: React.FC<LanguageModalProps> = ({
  isVisible,
  setIsVisible,
  onSelect,
}) => {
  const { selectedLanguage } = useAppSelector(state => state.preferences);

  const closeModal = () => {
    setIsVisible(false);
  };

  const renderItem = ({
    item,
    index,
  }: {
    item: LanguageOption;
    index: number;
  }) => {
    const isSelected = selectedLanguage === item.value;

    const selectedIndex = languageOptions.findIndex(
      lang => lang.value === selectedLanguage,
    );

    const removeBorder =
      isSelected ||
      index === selectedIndex - 1 ||
      index === languageOptions.length - 1;

    return (
      <TouchableOpacity
        style={[
          styles.itemContainer,
          !isSelected && !removeBorder && styles.highlightItem,
          isSelected && styles.selectedItem,
          removeBorder && { borderBottomWidth: 0 },
        ]}
        onPress={() => {
          onSelect(item);
          closeModal();
        }}
      >
        <CustomText
          fontFamily="interBold"
          fontSize={16}
          color={COLORS.white}
          style={{
            marginBottom: verticalScale(4),
            fontWeight: '700',
            letterSpacing: 0.5,
          }}
        >
          {t(item.label)}
        </CustomText>
        {item.subtitle && (
          <CustomText
            fontFamily="interMedium"
            fontSize={13}
            color={COLORS.subtitle}
            style={{
              fontWeight: '400',
              letterSpacing: 0.2,
            }}
          >
            {t(item.subtitle)}
          </CustomText>
        )}
      </TouchableOpacity>
    );
  };


  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      onRequestClose={closeModal}
    >
      <TouchableOpacity
        onPress={closeModal}
        activeOpacity={1}
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.5)',
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: horizontalScale(10),
        }}
      >
        <View
          style={styles.modalContainer}
          onStartShouldSetResponder={() => true}
          onResponderRelease={e => e.stopPropagation()}
        >
          <FlatList
            data={languageOptions}
            keyExtractor={item => item.id}
            renderItem={renderItem}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

export default LanguageModal;

const styles = StyleSheet.create({
  modalContainer: {
    width: '90%',
    gap: verticalScale(15),
    overflow: 'hidden',
    borderRadius: 10,
    backgroundColor: COLORS.modalInner,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.linearVoilet,
  },

  itemContainer: {
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(20),
  },
  highlightItem: {
    borderBottomWidth: 0.5,
    borderColor: COLORS.linearVoilet,
  },
  selectedItem: {
    backgroundColor: COLORS.modalSelected,
    borderRadius: 8,
    paddingVertical: verticalScale(10),
  },
  separator: {
    backgroundColor: COLORS.linearVoilet,
    opacity: 0.3,
  },
});

