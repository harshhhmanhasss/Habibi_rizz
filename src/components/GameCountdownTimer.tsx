import { View } from 'react-native';
import Svg, {
  Defs,
  Path,
  LinearGradient as SvgLinearGradient,
  Stop,
  Circle,
} from 'react-native-svg';
import { useCountdown } from 'react-native-countdown-circle-timer';
import { horizontalScale, verticalScale } from '../utils/Metrics';
import { CustomText } from './CustomText';
import COLORS from '../utils/Colors';

const minDim = Math.min(horizontalScale(186), verticalScale(186));
const TIMER_SIZE = minDim;
const STROKE_WIDTH = Math.max(12, Math.round(minDim * 0.09));

const GameCountdownTimer = ({
  duration,
  isPlaying,
  onComplete,
}: {
  duration: number;
  isPlaying: boolean;
  onComplete?: () => void;
}) => {
  const {
    path,
    pathLength,
    strokeDashoffset,
    remainingTime = duration,
    size,
    strokeWidth: hookStrokeWidth,
  } = useCountdown({
    isPlaying,
    duration,
    colors: 'url(#gradient)',
    size: TIMER_SIZE,
    strokeWidth: STROKE_WIDTH,
  });

  if (remainingTime === 0) {
    onComplete?.();
  }

  return (
    <View
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        width: TIMER_SIZE,
        height: TIMER_SIZE + STROKE_WIDTH * 1.5, // Add more extra height to prevent cutting
        marginBottom: STROKE_WIDTH * 1.5,
      }}
    >
      <Svg width={TIMER_SIZE} height={TIMER_SIZE}>
        <Defs>
          {/* Multi-stop gradient along the progress stroke */}
          <SvgLinearGradient id="gradient" x1="10%" y1="10%" x2="60%" y2="0%">
            <Stop offset="0%" stopColor={COLORS.linearPink} />
            <Stop offset="40%" stopColor={COLORS.linearPink} />
            <Stop offset="100%" stopColor={COLORS.pink} />
          </SvgLinearGradient>
        </Defs>

        {/* Full circle trail with exact background color */}
        <Circle
          cx={TIMER_SIZE / 2}
          cy={TIMER_SIZE / 2}
          r={(TIMER_SIZE - STROKE_WIDTH) / 2}
          fill="none"
          stroke={COLORS.linearVoilet}
          strokeWidth={STROKE_WIDTH}
        />

        {/* Progress arc with smooth rounded ends and gradient */}
        <Path
          d={path}
          fill="none"
          stroke="url(#gradient)"
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="butt"
          strokeDasharray={pathLength}
          strokeDashoffset={strokeDashoffset}
        />
      </Svg>

      {/* Center content with solid dark background */}
      <View
        style={{
          position: 'absolute',
          top: STROKE_WIDTH * 1.1 + STROKE_WIDTH * 0.75,
          left: STROKE_WIDTH * 1.1,
          height: TIMER_SIZE - STROKE_WIDTH * 2.2,
          width: TIMER_SIZE - STROKE_WIDTH * 2.2,
          borderRadius: (TIMER_SIZE - STROKE_WIDTH * 2.2) / 2,
          justifyContent: 'center',
          alignItems: 'center',
          gap: verticalScale(2),
        }}
      >
        <CustomText
          fontFamily="syncopateBold"
          fontSize={32}
          color={COLORS.white}
        >
          {remainingTime}
        </CustomText>

        <CustomText
          fontFamily="syncopateBold"
          fontSize={12}
          color={COLORS.white}
        >
          SECONDS
        </CustomText>
      </View>
    </View>
  );
};

export default GameCountdownTimer;
