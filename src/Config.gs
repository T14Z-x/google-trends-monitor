const APP_CONFIG = Object.freeze({
  SPREADSHEET_ID: '',
  SPREADSHEET_ID_PROPERTY: 'SPREADSHEET_ID',
  COLLECTION_INTERVAL_MINUTES: 15,
  COUNTRIES: [
    { code: 'US', name: 'USA' },
    { code: 'GB', name: 'UK' },
    { code: 'CA', name: 'Canada' },
    { code: 'AU', name: 'Australia' }
  ],
  SHEETS: {
    DASHBOARD: 'Dashboard',
    NEW_TRENDS: 'New Trends',
    ACTIVE_TRENDS: 'Active Trends',
    CURRENT: 'Current Trends',
    HISTORY: 'Trend History',
    EVENTS: 'Trend Events',
    LOGS: 'Fetch Logs'
  },
  COUNTRY_SHEETS: {
    US: 'USA',
    GB: 'UK',
    CA: 'Canada',
    AU: 'Australia'
  },
  HEADERS: {
    'Current Trends': [
      'trend_id', 'country_code', 'country', 'topic', 'normalized_topic',
      'traffic', 'source_published_at', 'first_detected_at',
      'last_detected_at', 'is_active', 'status', 'source_url', 'updated_at'
    ],
    'Trend History': [
      'snapshot_id', 'trend_id', 'country_code', 'country', 'topic',
      'detected_at', 'traffic', 'source_published_at', 'run_id'
    ],
    'Trend Events': [
      'event_id', 'trend_id', 'country_code', 'country', 'topic',
      'episode_started_at', 'episode_last_seen_at', 'episode_ended_at',
      'episode_status', 'consecutive_misses'
    ],
    'Fetch Logs': [
      'run_id', 'country_code', 'country', 'started_at', 'completed_at',
      'http_status', 'records_received', 'status', 'error_message'
    ]
  },
  DISPLAY_HEADERS: {
    'Dashboard': ['Metric', 'Value'],
    'New Trends': [
      'Country', 'Topic', 'Traffic', 'First Detected', 'Last Detected',
      'Trend Age', 'Source URL'
    ],
    'Active Trends': [
      'Country', 'Topic', 'Traffic', 'First Detected', 'Last Detected',
      'Status', 'Source URL'
    ],
    'USA': [
      'Topic', 'Traffic', 'First Detected', 'Last Detected',
      'Trend Age', 'Status', 'Source URL'
    ],
    'UK': [
      'Topic', 'Traffic', 'First Detected', 'Last Detected',
      'Trend Age', 'Status', 'Source URL'
    ],
    'Canada': [
      'Topic', 'Traffic', 'First Detected', 'Last Detected',
      'Trend Age', 'Status', 'Source URL'
    ],
    'Australia': [
      'Topic', 'Traffic', 'First Detected', 'Last Detected',
      'Trend Age', 'Status', 'Source URL'
    ]
  }
});

function getSpreadsheetId_() {
  let id = '';
  if (typeof PropertiesService !== 'undefined' && PropertiesService.getScriptProperties) {
    id = PropertiesService.getScriptProperties().getProperty(APP_CONFIG.SPREADSHEET_ID_PROPERTY) || '';
  }
  id = String(id).trim();

  if (!id && APP_CONFIG.SPREADSHEET_ID &&
      APP_CONFIG.SPREADSHEET_ID !== 'PASTE_YOUR_SPREADSHEET_ID_HERE') {
    id = String(APP_CONFIG.SPREADSHEET_ID).trim();
  }

  if (!id) {
    throw new Error(
      'Missing SPREADSHEET_ID. Set Script Property "' +
      APP_CONFIG.SPREADSHEET_ID_PROPERTY +
      '" in Apps Script Project Settings.'
    );
  }
  return id;
}

function assertConfigured_() {
  return getSpreadsheetId_();
}
