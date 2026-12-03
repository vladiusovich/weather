/** One entry of products/alerts.json */
export interface NoaaAlertRow {
    product_id: string;
    /** UTC, e.g. "2026-12-03 12:09:35.423" */
    issue_datetime: string;
    /** Plain-text bulletin with "\r\n" line breaks */
    message: string;
}

export type NoaaAlertsResponse = NoaaAlertRow[];
