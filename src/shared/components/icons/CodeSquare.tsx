import { memo, type JSX } from 'react'
import { Svg, Path, Rect, type SvgProps } from 'react-native-svg'
import { themed, type IconProps } from '@tamagui/helpers-icon'

export const CodeSquare: (props: IconProps) => JSX.Element = themed(
  memo(function CodeSquare(props: IconProps) {
    const { color = 'black', size = 24, ...otherProps } = props as SvgProps & {
      color?: string
      size?: number
    }
    return (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...otherProps}
      >
        <Path d="m10 9-3 3 3 3" stroke={color} />
        <Path d="m14 15 3-3-3-3" stroke={color} />
        <Rect x="3" y="3" width="18" height="18" rx="2" stroke={color} />
      </Svg>
    )
  })
)
