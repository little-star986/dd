const clamp = (value, min, max) => {
  const number = Number.parseInt(value, 10)
  if (Number.isNaN(number)) return min
  return Math.max(min, Math.min(max, number))
}

const formatTime = (totalSeconds) => {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

Page({
  data: {
    minutes: 5,
    seconds: 0,
    remainingSeconds: 300,
    isRunning: false,
    displayTime: '05:00',
    statusText: '准备开始',
    theme: 'warm',
    showSettings: false,
    isLandscape: false,
    themes: [
      { id: 'warm', name: '米白', swatches: ['#fafaf8', '#181816', '#e4e0d8'] },
      { id: 'sage', name: '墨绿', swatches: ['#f3f6f1', '#2f5f46', '#d8e1d3'] },
      { id: 'blue', name: '海盐蓝', swatches: ['#f3f7fb', '#2f5f8f', '#d7e2ec'] },
      { id: 'rose', name: '莓果粉', swatches: ['#fbf5f5', '#8f4a55', '#eadada'] },
      { id: 'night', name: '夜间黑', swatches: ['#121312', '#e9dfc8', '#333630'] }
    ],
    presets: [
      { label: '1 分钟', minutes: 1, seconds: 0 },
      { label: '5 分钟', minutes: 5, seconds: 0 },
      { label: '10 分钟', minutes: 10, seconds: 0 }
    ]
  },

  onLoad() {
    this.boundWindowResize = this.handleWindowResize.bind(this)
    this.updateOrientation()
    wx.onWindowResize(this.boundWindowResize)
  },

  onUnload() {
    if (this.boundWindowResize) {
      wx.offWindowResize(this.boundWindowResize)
    }
    this.clearTimer()
  },

  handleWindowResize(res) {
    const { windowWidth, windowHeight } = res.size
    this.setData({
      isLandscape: windowWidth > windowHeight
    })
  },

  updateOrientation() {
    const info = wx.getSystemInfoSync()
    this.setData({
      isLandscape: info.windowWidth > info.windowHeight
    })
  },

  onToggleSettings() {
    this.setData({
      showSettings: !this.data.showSettings
    })
  },

  onThemeSelect(event) {
    this.setData({
      theme: event.currentTarget.dataset.theme,
      showSettings: false
    })
  },

  onMinutesInput(event) {
    const minutes = clamp(event.detail.value, 0, 999)
    this.updateDuration(minutes, this.data.seconds)
  },

  onSecondsInput(event) {
    const seconds = clamp(event.detail.value, 0, 59)
    this.updateDuration(this.data.minutes, seconds)
  },

  onPresetTap(event) {
    if (this.data.isRunning) return
    const { minutes, seconds } = event.currentTarget.dataset
    this.updateDuration(Number(minutes), Number(seconds))
  },

  onToggle() {
    if (this.data.isRunning) {
      this.pause()
      return
    }

    if (this.data.remainingSeconds <= 0) {
      this.updateDuration(this.data.minutes || 1, this.data.seconds)
    }

    this.start()
  },

  onReset() {
    this.clearTimer()
    const total = this.getTotalSeconds()
    this.setData({
      remainingSeconds: total,
      displayTime: formatTime(total),
      isRunning: false,
      statusText: '准备开始'
    })
  },

  updateDuration(minutes, seconds) {
    const total = minutes * 60 + seconds
    this.setData({
      minutes,
      seconds,
      remainingSeconds: total,
      displayTime: formatTime(total),
      statusText: total > 0 ? '准备开始' : '请设置时间'
    })
  },

  getTotalSeconds() {
    return this.data.minutes * 60 + this.data.seconds
  },

  start() {
    if (this.data.remainingSeconds <= 0) return

    this.setData({
      isRunning: true,
      statusText: '倒计时中'
    })

    this.timer = setInterval(() => {
      const next = this.data.remainingSeconds - 1

      if (next <= 0) {
        this.clearTimer()
        this.setData({
          remainingSeconds: 0,
          displayTime: '00:00',
          isRunning: false,
          statusText: '时间到'
        })
        wx.vibrateShort({ type: 'medium' })
        return
      }

      this.setData({
        remainingSeconds: next,
        displayTime: formatTime(next)
      })
    }, 1000)
  },

  pause() {
    this.clearTimer()
    this.setData({
      isRunning: false,
      statusText: '已暂停'
    })
  },

  clearTimer() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
  }
})
