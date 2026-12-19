import { memo, type JSX } from 'react'
import { Svg, Path, type SvgProps } from 'react-native-svg'
import { themed, type IconProps } from '@tamagui/helpers-icon'

export const CloudDrizzle: (props: IconProps) => JSX.Element = themed(
  memo(function CloudDrizzle(props: IconProps) {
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
        <Path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" stroke={color} />
        <Path d="M8 19v1" stroke={color} />
        <Path d="M8 14v1" stroke={color} />
        <Path d="M16 19v1" stroke={color} />
        <Path d="M16 14v1" stroke={color} />
        <Path d="M12 21v1" stroke={color} />
        <Path d="M12 16v1" stroke={color} />
      </Svg>
    )
  })
)
