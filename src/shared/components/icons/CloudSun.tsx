import { memo, type JSX } from 'react'
import { Svg, Path, type SvgProps } from 'react-native-svg'
import { themed, type IconProps } from '@tamagui/helpers-icon'

export const CloudSun: (props: IconProps) => JSX.Element = themed(
  memo(function CloudSun(props: IconProps) {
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
        <Path d="M12 2v2" stroke={color} />
        <Path d="m4.93 4.93 1.41 1.41" stroke={color} />
        <Path d="M20 12h2" stroke={color} />
        <Path d="m19.07 4.93-1.41 1.41" stroke={color} />
        <Path d="M15.947 12.65a4 4 0 0 0-5.925-4.128" stroke={color} />
        <Path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z" stroke={color} />
      </Svg>
    )
  })
)
