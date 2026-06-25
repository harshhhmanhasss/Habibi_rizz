import React, { Dispatch, SetStateAction } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Modal,
} from 'react-native';
import COLORS from '../../utils/Colors';
import { horizontalScale, hp, verticalScale } from '../../utils/Metrics';
import { CustomText } from '../CustomText';
import { ArabicDialect } from '../../typings/type';
import { arabicDialects } from '../../utils/Seeds';
import { useAppSelector } from '../../redux/store';

interface DialectModalProps {
  isVisible: boolean;
  setIsVisible: Dispatch<SetStateAction<boolean>>;
  onSelect: (item: ArabicDialect) => void;
}

const DialectModal: React.FC<DialectModalProps> = ({
  isVisible,
  setIsVisible,
  onSelect,
}) => {
  const { selectedDialect } = useAppSelector(state => state.preferences);
  const closeModal = () => {
    setIsVisible(false);
  };

  const renderItem = ({
    item,
    index,
  }: {
    item: ArabicDialect;
    index: number;
  }) => {
    const isSelected = selectedDialect === item.value;

    const selectedIndex = arabicDialects.findIndex(
      d => d.value === selectedDialect,
    );

    const removeBorder =
      isSelected ||
      index === selectedIndex - 1 ||
      index === arabicDialects.length - 1;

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
          {item.label}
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
            {item.subtitle}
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
            data={arabicDialects}
            showsVerticalScrollIndicator={false}
            bounces={false}
            keyExtractor={item => item.id}
            renderItem={renderItem}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

export default DialectModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '90%',
    gap: verticalScale(15),
    overflow: 'hidden',
    borderRadius: 10,
    backgroundColor: COLORS.modalInner,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.linearVoilet,
    maxHeight: hp(80),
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
  closeIcon: {
    position: 'absolute',
    right: 10,
    padding: 5,
    zIndex: 10,
  },
});

