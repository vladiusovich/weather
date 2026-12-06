export const CHART_CONSTANTS = {
    // Domain padding
    Y_DOMAIN_PADDING_RATIO: 0.05,

    // Axis dimensions
    AXIS_OFFSET_WIDTH: 28,
    TICK_LENGTH: 6,
    LABEL_OFFSET: 8,

    // Text sizes
    FONT_SIZE: 10,

    // Default ticks
    DEFAULT_TICKS: 5,

    // Stroke widths
    DEFAULT_STROKE_WIDTH: 1,
    AXIS_STROKE_WIDTH: 1,
    GRID_STROKE_WIDTH: 1,

    // Dots drawn by `showPoints`
    POINT_RADIUS: 3,
} as const;

// Default padding for chart
export const DEFAULT_PADDING = {
    // the top tick label is centered on the plot's top edge (e.g. 100 on a 0–100 axis): keep room for it
    top: CHART_CONSTANTS.FONT_SIZE,
    right: 18,
    bottom: 24,
    left: 24,
} as const;

// Default theme
export const DEFAULT_THEME = {
    axisColor: "#bcbcbc8e",
    gridColor: "#ffffff21",
    lineColor: "#2563eb",
    labelColor: "#c5c5c5ff",
} as const;