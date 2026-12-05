function install15MinuteTrigger() {
  // Avoid creating duplicate triggers for the same handler.
  ScriptApp.getProjectTriggers().forEach(trigger => {
    if (trigger.getHandlerFunction() === 'collectAllCountries') {
      ScriptApp.deleteTrigger(trigger);
    }
  });

  ScriptApp.newTrigger('collectAllCountries')
    .timeBased()
    .everyMinutes(15)
    .create();

  LoggerService.info('SYSTEM', '15-minute collection trigger installed.');
}

function removeCollectionTriggers() {
  ScriptApp.getProjectTriggers().forEach(trigger => {
    if (trigger.getHandlerFunction() === 'collectAllCountries') {
      ScriptApp.deleteTrigger(trigger);
    }
  });
}
