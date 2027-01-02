'use strict'

{
  const disabledKey = 'django-browser-reload:disabled'

  const isDisabled = () => {
    try {
      return window.sessionStorage.getItem(disabledKey) === '1'
    } catch {
      return false
    }
  }

  window.djangoBrowserReload = {
    disable () {
      try {
        window.sessionStorage.setItem(disabledKey, '1')
      } catch {
        // Ignore storage errors (e.g. sandboxed iframes)
      }
      console.debug('django-browser-reload disabled for this session.')
    },
    enable () {
      try {
        window.sessionStorage.removeItem(disabledKey)
      } catch {
        // Ignore storage errors (e.g. sandboxed iframes)
      }
      console.debug('django-browser-reload enabled for this session.')
    },
    isDisabled
  }

  const dataset = document.currentScript.dataset
  const workerScriptPath = dataset.workerScriptPath
  const eventsPath = dataset.eventsPath

  if (!window.SharedWorker) {
    console.debug('😭 django-browser-reload cannot work in this browser.')
  } else {
    const worker = new SharedWorker(workerScriptPath, {
      name: 'django-browser-reload'
    })

    worker.port.addEventListener('message', (event) => {
      if (event.data === 'Reload' && !isDisabled()) {
        location.reload()
      }
    })

    worker.port.postMessage({
      type: 'initialize',
      eventsPath
    })

    worker.port.start()
  }
}
