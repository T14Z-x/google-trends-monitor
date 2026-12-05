const HistoryService = {
  // Historical observations are appended by TrendService.
  // Future enhancement: query snapshots by trend_id and calculate
  // observation gaps, episode boundaries, and duration.
  getLookbackDate(periodHours) {
    return new Date(Date.now() - Number(periodHours) * 60 * 60 * 1000);
  }
};
