import { memo, type JSX } from 'react'
import { Svg, Path, type SvgProps } from 'react-native-svg'
import { themed, type IconProps } from '@tamagui/helpers-icon'

export const Wind: (props: IconProps) => JSX.Element = themed(
  memo(function Wind(props: IconProps) {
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
        <Path d="M12.8 19.6A2 2 0 1 0 14 16H2" stroke={color} />
        <Path d="M17.5 8a2.5 2.5 0 1 1 2 4H2" stroke={color} />
        <Path d="M9.8 4.4A2 2 0 1 1 11 8H2" stroke={color} />
      </Svg>
    )
  })
)
