import React, { Dispatch, SetStateAction } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Modal,
} from 'react-native';
import COLORS from '../../utils/Colors';
import { horizontalScale, verticalScale } from '../../utils/Metrics';
import { CustomText } from '../CustomText';
import { PersonalityTrait } from '../../typings/type';
import { personalityTraits } from '../../utils/Seeds';
import { useSelector } from 'react-redux';
import { RootState, useAppSelector } from '../../redux/store';

interface TraitsModalProps {
  isVisible: boolean;
  setIsVisible: Dispatch<SetStateAction<boolean>>;
  onSelect: (item: PersonalityTrait) => void;
}

const TraitsModal: React.FC<TraitsModalProps> = ({
  isVisible,
  setIsVisible,
  onSelect,
}) => {
  const selectedGender = useAppSelector(
    state => state.preferences.selectedGender,
  );
  const { selectedTrait } = useAppSelector(state => state.preferences);

  const filteredTraits = selectedGender
    ? personalityTraits.filter(trait => trait.gender === selectedGender)
    : personalityTraits;

  const closeModal = () => {
    setIsVisible(false);
  };

  const renderItem = ({
    item,
    index,
  }: {
    item: PersonalityTrait;
    index: number;
  }) => {
    const isSelected = selectedTrait?.value === item.value;

    const isBeforeSelected =
      selectedTrait &&
      index < filteredTraits.length - 1 &&
      filteredTraits[index + 1].value === selectedTrait.value;

    return (
      <TouchableOpacity
        style={[
          styles.itemContainer,
          !isSelected && styles.highlightItem,
          (index === filteredTraits.length - 1 ||
            isSelected ||
            isBeforeSelected) && { borderBottomWidth: 0 },
          isSelected && styles.selectedItem,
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
          backgroundColor: 'rgba(0,0,0,0.7)',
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
            data={filteredTraits}
            keyExtractor={item => item.id}
            renderItem={renderItem}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

export default TraitsModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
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

