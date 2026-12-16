window.__ModuleLoader__.load({
  id: '@local/dsh-starry-sky',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const useSyncExternalStore = React.useSyncExternalStore

    const STYLE_ID = 'dsh-starry-sky-background'
    const CANVAS_ID = 'dsh-starry-sky-canvas'
    const CONSTELLATION_LABEL_ID = 'dsh-starry-sky-constellation-label'
    const STYLE_SOURCE = 'dsh-starry-sky'
    const TAU = Math.PI * 2
    const FRAME_MS = 1000 / 30
    const METEOR_MODES = {
      low: { firstMin: 15, firstMax: 35, gapMin: 45, gapMax: 120 },
      medium: { firstMin: 7, firstMax: 17, gapMin: 18, gapMax: 42 },
      high: { firstMin: 3, firstMax: 8, gapMin: 4, gapMax: 11 },
    }
    const METEOR_COUNTS = [1, 3, 7]
    const METEOR_STAR_GAP_MIN = 0.6
    const METEOR_STAR_GAP_MAX = 1.6
    const SETTINGS_KEY = 'dsh-starry-sky:settings'
    const SETTINGS_LOCALE = 'starrySky'

    const DEFAULT_SETTINGS = Object.freeze({
      brightStars: 8,
      constellationCount: 6,
      brightness: 1,
      twinkle: 1,
      motionMode: 'polar',
      movement: 1,
      milkyWay: true,
      constellations: true,
      meteors: true,
      meteorCount: 1,
      meteorMode: 'low',
      meteorSpeed: 1,
      parallax: true,
    })

    const SETTINGS_LABELS = {
      ru: {
        summary: 'Настройки звёздного неба',
        title: 'Настройки неба',
        hint: 'Изменения применяются сразу и сохраняются в DSH.',
        brightStars: 'Количество ярких звёзд',
        constellationCount: 'Количество созвездий',
        brightness: 'Общая яркость',
        twinkle: 'Скорость мерцания',
        motionMode: 'Режим движения звёзд',
        motionPolar: 'Вокруг Полярной',
        motionChaotic: 'Хаотичное',
        motionHint: 'Вокруг Полярной — небо вращается вокруг отмеченной звезды. Хаотичное — звёзды дрейфуют независимо в разные стороны.',
        movement: 'Скорость движения неба',
        milkyWay: 'Млечный Путь',
        constellations: 'Созвездия',
        meteors: 'Падающие звёзды',
        meteorCount: 'Количество падающих звёзд',
        meteorCountLow: 'Мало',
        meteorCountMedium: 'Средне',
        meteorCountHigh: 'Много',
        meteorCountHint: 'В одной серии: 1, 3 или 7 звёзд; падают поочерёдно.',
        meteorMode: 'Частота серий',
        meteorFreqLow: 'Редко',
        meteorFreqMedium: 'Средне',
        meteorFreqHigh: 'Часто',
        meteorFreqHint: 'Пауза между сериями: 45–120, 18–42 или 4–11 секунд.',
        meteorSpeed: 'Скорость падения звёзд',
        parallax: 'Параллакс',
        reset: 'Сбросить',
      },
      en: {
        summary: 'Starry sky settings',
        title: 'Sky settings',
        hint: 'Changes apply immediately and are saved in DSH.',
        brightStars: 'Bright star count',
        constellationCount: 'Constellation count',
        brightness: 'Overall brightness',
        twinkle: 'Twinkle speed',
        motionMode: 'Star motion mode',
        motionPolar: 'Around Polaris',
        motionChaotic: 'Chaotic',
        motionHint: 'Around Polaris rotates the sky around the marked star. Chaotic lets stars drift independently in different directions.',
        movement: 'Sky motion speed',
        milkyWay: 'Milky Way',
        constellations: 'Constellations',
        meteors: 'Shooting stars',
        meteorCount: 'Shooting star count',
        meteorCountLow: 'Few',
        meteorCountMedium: 'Medium',
        meteorCountHigh: 'Many',
        meteorCountHint: 'Per series: 1, 3, or 7 stars; they fall one after another.',
        meteorMode: 'Series frequency',
        meteorFreqLow: 'Rare',
        meteorFreqMedium: 'Medium',
        meteorFreqHigh: 'Frequent',
        meteorFreqHint: 'Pause between series: 45–120, 18–42, or 4–11 seconds.',
        meteorSpeed: 'Shooting star speed',
        parallax: 'Parallax',
        reset: 'Reset',
      },
    }

    /** Local star positions, color, draw size, and twinkle phase for recognizable figures. */
    const CONSTELLATIONS = [
      {
        id: 'ursa-major',
        x: 0.20,
        y: 0.14,
        width: 0.18,
        height: 0.15,
        phase: 0.4,
        twinkle: 0.9,
        stars: [
          [0.18, 0.30, 1, 17, 0.20],
          [0.20, 0.60, 1, 15, 1.60],
          [0.48, 0.65, 2, 15, 2.90],
          [0.50, 0.38, 1, 14, 4.20],
          [0.68, 0.28, 1, 16, 5.10],
          [0.84, 0.18, 2, 16, 0.90],
          [0.98, 0.05, 2, 15, 3.70],
        ],
        links: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]],
      },
      {
        id: 'cassiopeia',
        x: 0.38,
        y: 0.17,
        width: 0.12,
        height: 0.10,
        phase: 2.1,
        twinkle: 0.8,
        stars: [
          [0.02, 0.46, 1, 16, 0.70],
          [0.22, 0.10, 2, 17, 2.30],
          [0.46, 0.55, 1, 14, 3.80],
          [0.72, 0.12, 2, 16, 1.20],
          [0.98, 0.50, 1, 15, 5.40],
        ],
        links: [[0, 1], [1, 2], [2, 3], [3, 4]],
      },
      {
        id: 'orion',
        x: 0.21,
        y: 0.55,
        width: 0.15,
        height: 0.24,
        phase: 4.3,
        twinkle: 1.0,
        stars: [
          [0.22, 0.18, 6, 21, 0.50],
          [0.76, 0.24, 2, 18, 2.10],
          [0.38, 0.50, 1, 15, 3.30],
          [0.52, 0.52, 1, 15, 4.70],
          [0.66, 0.54, 1, 15, 0.10],
          [0.30, 0.88, 2, 18, 1.30],
          [0.82, 0.82, 2, 20, 5.80],
        ],
        links: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [5, 6]],
      },
      {
        id: 'cygnus',
        x: 0.62,
        y: 0.22,
        width: 0.21,
        height: 0.18,
        phase: 1.3,
        twinkle: 0.85,
        stars: [
          [0.30, 0.12, 2, 18, 0.60],
          [0.42, 0.46, 1, 16, 2.80],
          [0.55, 0.90, 4, 15, 4.10],
          [0.06, 0.38, 1, 14, 1.70],
          [0.92, 0.55, 2, 14, 5.20],
        ],
        links: [[0, 1], [1, 2], [3, 1], [1, 4]],
      },
      {
        id: 'pegasus',
        x: 0.74,
        y: 0.37,
        width: 0.18,
        height: 0.17,
        phase: 3.2,
        twinkle: 0.85,
        stars: [
          [0.18, 0.50, 2, 16, 0.80],
          [0.18, 0.86, 5, 16, 2.40],
          [0.55, 0.86, 2, 14, 4.50],
          [0.55, 0.50, 2, 17, 1.60],
          [0.88, 0.28, 3, 14, 3.70],
          [0.40, 0.25, 1, 13, 5.10],
        ],
        links: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [0, 5]],
      },
      {
        id: 'leo',
        x: 0.67,
        y: 0.59,
        width: 0.24,
        height: 0.20,
        phase: 5.1,
        twinkle: 0.90,
        stars: [
          [0.25, 0.78, 2, 18, 0.30],
          [0.16, 0.55, 1, 13, 2.20],
          [0.10, 0.36, 4, 16, 3.90],
          [0.22, 0.18, 1, 13, 5.30],
          [0.43, 0.24, 1, 13, 1.10],
          [0.53, 0.36, 2, 15, 4.60],
          [0.68, 0.52, 1, 14, 0.90],
          [0.94, 0.42, 2, 17, 2.70],
          [0.80, 0.72, 1, 13, 5.80],
        ],
        links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [0, 6]],
      },
      {
        id: 'scorpius',
        x: 0.44,
        y: 0.63,
        width: 0.17,
        height: 0.21,
        phase: 2.7,
        twinkle: 0.90,
        stars: [
          [0.32, 0.42, 6, 20, 0.40],
          [0.17, 0.28, 2, 14, 1.80],
          [0.42, 0.30, 2, 14, 3.10],
          [0.54, 0.38, 1, 13, 4.50],
          [0.45, 0.52, 1, 13, 5.60],
          [0.37, 0.63, 1, 13, 0.90],
          [0.47, 0.71, 1, 13, 2.30],
          [0.59, 0.77, 1, 13, 3.70],
          [0.70, 0.84, 2, 14, 5.00],
          [0.82, 0.88, 1, 14, 1.20],
          [0.91, 0.77, 2, 15, 2.60],
          [0.83, 0.65, 1, 13, 4.00],
        ],
        links: [[0, 1], [1, 2], [2, 0], [3, 0], [0, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11]],
      },
      {
        id: 'gemini',
        x: 0.41,
        y: 0.30,
        width: 0.14,
        height: 0.18,
        phase: 3.8,
        twinkle: 0.85,
        stars: [
          [0.30, 0.22, 2, 17, 0.50],
          [0.68, 0.26, 5, 18, 2.10],
          [0.22, 0.45, 1, 14, 5.00],
          [0.49, 0.42, 1, 14, 3.60],
          [0.82, 0.48, 1, 14, 1.20],
          [0.74, 0.72, 1, 15, 2.90],
          [0.40, 0.72, 1, 13, 4.30],
          [0.24, 0.84, 1, 13, 5.70],
        ],
        links: [[0, 2], [2, 6], [6, 7], [1, 3], [3, 4], [4, 5], [5, 6]],
      },
      {
        id: 'andromeda',
        x: 0.80,
        y: 0.09,
        width: 0.13,
        height: 0.18,
        phase: 4.6,
        twinkle: 0.85,
        stars: [
          [0.14, 0.18, 2, 17, 0.70],
          [0.32, 0.42, 2, 14, 2.30],
          [0.52, 0.62, 5, 16, 3.90],
          [0.66, 0.70, 1, 13, 5.20],
          [0.80, 0.76, 1, 13, 1.50],
          [0.92, 0.84, 4, 15, 2.90],
        ],
        links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]],
      },
      {
        id: 'lyra',
        x: 0.52,
        y: 0.14,
        width: 0.09,
        height: 0.13,
        phase: 5.9,
        twinkle: 0.80,
        stars: [
          [0.22, 0.18, 2, 18, 0.40],
          [0.38, 0.48, 1, 14, 2.00],
          [0.62, 0.42, 1, 14, 3.40],
          [0.70, 0.62, 1, 14, 4.90],
          [0.48, 0.74, 1, 14, 1.10],
          [0.30, 0.62, 1, 13, 5.50],
        ],
        links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 1]],
      },
    ]

    const COLORS = [
      { r: 255, g: 255, b: 255 },
      { r: 219, g: 230, b: 255 },
      { r: 168, g: 196, b: 255 },
      { r: 255, g: 242, b: 214 },
      { r: 255, g: 213, b: 128 },
      { r: 255, g: 180, b: 110 },
      { r: 255, g: 147, b: 92 },
    ]

    const CONSTELLATION_NAMES = {
      'ursa-major': { en: 'Ursa Major', ru: 'Большая Медведица' },
      'cassiopeia': { en: 'Cassiopeia', ru: 'Кассиопея' },
      'orion': { en: 'Orion', ru: 'Орион' },
      'cygnus': { en: 'Cygnus', ru: 'Лебедь' },
      'pegasus': { en: 'Pegasus', ru: 'Пегас' },
      'leo': { en: 'Leo', ru: 'Лев' },
      'scorpius': { en: 'Scorpius', ru: 'Скорпион' },
      'gemini': { en: 'Gemini', ru: 'Близнецы' },
      'andromeda': { en: 'Andromeda', ru: 'Андромеда' },
      'lyra': { en: 'Lyra', ru: 'Лира' },
      'betelgeuse': { en: 'Betelgeuse', ru: 'Бетельгейзе' },
      'polaris': { en: 'Polaris', ru: 'Полярная звезда' },
      'earth': { en: 'Earth', ru: 'Земля' },
    }

    /** Logical sprite sizes for the star field and constellation stars. */
    const KINDS = {
      dust: { size: 11, core: 0.48, halo: 0.26, sparkle: false },
      medium: { size: 16, core: 0.68, halo: 0.32, sparkle: false },
      bright: { size: 24, core: 0.9, halo: 0.38, sparkle: false },
      sparkle: { size: 32, core: 0.85, halo: 0.38, sparkle: true },
    }

    const STAR_TUNING = {
      dust: {
        speed: [0.22, 0.75],
        base: [0.26, 0.56],
        floor: [0.35, 0.62],
        twinkle: [1.0, 2.8],
        scale: [0.72, 1.12],
      },
      medium: {
        speed: [0.16, 0.6],
        base: [0.38, 0.68],
        floor: [0.4, 0.68],
        twinkle: [0.9, 2.4],
        scale: [0.8, 1.2],
      },
      bright: {
        speed: [0.1, 0.4],
        base: [0.58, 0.82],
        floor: [0.46, 0.74],
        twinkle: [0.8, 2.0],
        scale: [0.85, 1.15],
      },
      sparkle: {
        speed: [0.1, 0.35],
        base: [0.64, 0.86],
        floor: [0.5, 0.78],
        twinkle: [0.7, 1.8],
        scale: [0.85, 1.1],
      },
    }

    /**
     * Chaotic drift tuning. STAR_TUNING speed becomes a fraction of the smaller
     * viewport side per second; the turn rate and retarget interval keep the
     * path wandering instead of moving in a straight line.
     */
    const CHAOTIC_SPEED_SCALE = 0.008
    const CHAOTIC_TURN_MIN = 0.18
    const CHAOTIC_TURN_MAX = 0.55
    const CHAOTIC_TURN_CHANGE_MIN = 2.2
    const CHAOTIC_TURN_CHANGE_MAX = 7.5

    const POLARIS = { x: 0.32, y: 0.34 }
    const ORION_INDEX = CONSTELLATIONS.findIndex(group => group.id === 'orion')
    const BETELGEUSE = { groupId: 'orion', starIndex: 0 }
    const EARTH = { x: 0.88, y: 0.58, depth: 0.55, phase: 1.7 }
    const EARTH_HIT_RADIUS = 18
    const POLARIS_HIT_RADIUS = 22
    const BETELGEUSE_HIT_RADIUS = 22
    const BETELGEUSE_HOVER_GROWTH = 1
    const HOVER_GROWTH = 0.5

    const SKY_ROTATION_RAD_PER_SECOND = 0.001
    const PARALLAX_X = 0.004
    const PARALLAX_Y = 0.006
    const STAR_DEPTH = { dust: 0.35, medium: 0.55, bright: 0.8, sparkle: 1 }
    const CONSTELLATION_PARALLAX = 0.75

    /** Small deterministic PRNG so every launch gets the same arrangement. */
    function createRandom(seed) {
      let state = seed >>> 0
      return () => {
        state = (state * 1664525 + 1013904223) >>> 0
        return state / 4294967296
      }
    }

    function pickColor(random) {
      const roll = random()
      if (roll < 0.42) return 0
      if (roll < 0.68) return 1
      if (roll < 0.82) return 2
      if (roll < 0.90) return 3
      if (roll < 0.96) return 4
      if (roll < 0.99) return 5
      return 6
    }

    function gaussian(random) {
      const u = Math.max(random(), Number.EPSILON)
      const v = random()
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v)
    }

    function rgba(color, alpha) {
      return `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha.toFixed(3)})`
    }

    const settingsListeners = new Set()
    let settingsState = null

    function clamp(value, min, max) {
      return Math.min(max, Math.max(min, value))
    }

    function smoothstep(edge0, edge1, value) {
      const t = clamp((value - edge0) / (edge1 - edge0), 0, 1)
      return t * t * (3 - 2 * t)
    }

    function meteorConfig(mode) {
      return METEOR_MODES[mode] ?? METEOR_MODES.low
    }

    function meteorDelay(config, first) {
      const min = first ? config.firstMin : config.gapMin
      const max = first ? config.firstMax : config.gapMax
      return min + Math.random() * (max - min)
    }

    function numberSetting(value, fallback, min, max) {
      const number = Number(value)
      return Number.isFinite(number) ? clamp(number, min, max) : fallback
    }

    function normalizeSettings(input) {
      const source = input !== null && typeof input === 'object' ? input : {}
      return {
        brightStars: Math.round(numberSetting(source.brightStars, DEFAULT_SETTINGS.brightStars, 0, 20)),
        constellationCount: Math.round(numberSetting(source.constellationCount, DEFAULT_SETTINGS.constellationCount, 0, 10)),
        brightness: numberSetting(source.brightness, DEFAULT_SETTINGS.brightness, 0.5, 1.5),
        twinkle: numberSetting(source.twinkle, DEFAULT_SETTINGS.twinkle, 0, 2),
        motionMode: source.motionMode === 'chaotic' ? 'chaotic' : 'polar',
        movement: numberSetting(source.movement, DEFAULT_SETTINGS.movement, 0, 2),
        milkyWay: source.milkyWay !== false,
        constellations: source.constellations !== false,
        meteors: source.meteors !== false,
        meteorCount: METEOR_COUNTS.includes(Number(source.meteorCount))
          ? Number(source.meteorCount)
          : DEFAULT_SETTINGS.meteorCount,
        meteorMode: ['low', 'medium', 'high'].includes(source.meteorMode)
          ? source.meteorMode
          : DEFAULT_SETTINGS.meteorMode,
        meteorSpeed: numberSetting(source.meteorSpeed, DEFAULT_SETTINGS.meteorSpeed, 0.5, 2),
        parallax: source.parallax !== false,
      }
    }

    function loadSettings() {
      try {
        const raw = window.localStorage?.getItem(SETTINGS_KEY)
        return raw === null || raw === undefined
          ? { ...DEFAULT_SETTINGS }
          : normalizeSettings(JSON.parse(raw))
      } catch {
        return { ...DEFAULT_SETTINGS }
      }
    }

    function getSettings() {
      if (settingsState === null) settingsState = loadSettings()
      return settingsState
    }

    function saveSettings() {
      try {
        window.localStorage?.setItem(SETTINGS_KEY, JSON.stringify(settingsState))
      } catch {
        /* the current session still keeps the chosen values */
      }
    }

    function updateSettings(patch) {
      const previous = getSettings()
      settingsState = normalizeSettings({ ...previous, ...patch })
      saveSettings()
      for (const listener of settingsListeners) {
        try {
          listener(settingsState, previous)
        } catch {
          /* a faulty listener must not break the sky */
        }
      }
    }

    function resetSettings() {
      updateSettings({ ...DEFAULT_SETTINGS })
    }

    function subscribeSettings(listener) {
      settingsListeners.add(listener)
      return () => {
        settingsListeners.delete(listener)
      }
    }

    function createSprite(kind, colorIndex, dpr) {
      const spec = KINDS[kind]
      const color = COLORS[colorIndex]
      const pixels = Math.max(1, Math.ceil(spec.size * dpr))
      const canvas = document.createElement('canvas')
      canvas.width = pixels
      canvas.height = pixels
      const context = canvas.getContext('2d')
      if (!context) return canvas
      context.scale(dpr, dpr)

      const center = spec.size / 2
      const radius = spec.size / 2

      // Soft halo around the core.
      const halo = context.createRadialGradient(center, center, 0, center, center, radius)
      halo.addColorStop(0, rgba(color, spec.halo))
      halo.addColorStop(0.18, rgba(color, spec.halo * 0.6))
      halo.addColorStop(0.46, rgba(color, spec.halo * 0.16))
      halo.addColorStop(1, rgba(color, 0))
      context.fillStyle = halo
      context.fillRect(0, 0, spec.size, spec.size)

      // The star itself is a small solid core.
      context.beginPath()
      context.arc(center, center, spec.core, 0, TAU)
      context.fillStyle = rgba(color, 0.98)
      context.fill()

      // A few bright stars get a symmetrical four-point glint, never a tail.
      if (spec.sparkle) {
        const ray = spec.size * 0.32
        const drawRay = (horizontal) => {
          const gradient = horizontal
            ? context.createLinearGradient(center - ray, center, center + ray, center)
            : context.createLinearGradient(center, center - ray, center, center + ray)
          gradient.addColorStop(0, rgba(color, 0))
          gradient.addColorStop(0.5, rgba(color, 0.58))
          gradient.addColorStop(1, rgba(color, 0))
          context.strokeStyle = gradient
          context.lineWidth = 0.55
          context.beginPath()
          if (horizontal) {
            context.moveTo(center - ray, center)
            context.lineTo(center + ray, center)
          } else {
            context.moveTo(center, center - ray)
            context.lineTo(center, center + ray)
          }
          context.stroke()
        }
        context.save()
        context.globalCompositeOperation = 'lighter'
        drawRay(true)
        drawRay(false)
        context.restore()
      }

      return canvas
    }

    function makeStar(kind, band, source) {
      const settings = STAR_TUNING[kind]
      const x = source()
      const y = band
        ? Math.min(0.97, Math.max(0.03, 0.86 - 0.72 * x + gaussian(source) * 0.065))
        : source()
      const angle = source() * TAU
      const speed = settings.speed[0] + source() * (settings.speed[1] - settings.speed[0])
      const scale = settings.scale[0] + source() * (settings.scale[1] - settings.scale[0])
      const baseAlpha = settings.base[0] + source() * (settings.base[1] - settings.base[0])
      const floor = settings.floor[0] + source() * (settings.floor[1] - settings.floor[0])
      const twinkleSpeed = settings.twinkle[0] + source() * (settings.twinkle[1] - settings.twinkle[0])
      const colorIndex = pickColor(source)
      const phase = source() * TAU
      const driftSpeed = speed * CHAOTIC_SPEED_SCALE
      const driftTurn = CHAOTIC_TURN_MIN + (phase / TAU) * (CHAOTIC_TURN_MAX - CHAOTIC_TURN_MIN)
      return {
        kind,
        x,
        y,
        colorIndex,
        scale,
        baseAlpha,
        floor,
        twinkleSpeed,
        phase,
        driftAngle: angle,
        driftTargetAngle: angle,
        driftBaseSpeed: driftSpeed,
        driftSpeed,
        driftTargetSpeed: driftSpeed,
        driftTurn,
        driftNextTurnAt: phase * 1.1,
      }
    }

    function createFaintStars() {
      const random = createRandom(20261215)
      const stars = []
      const addStar = (kind, band) => stars.push(makeStar(kind, band, random))

      // A broad field with a denser diagonal aligned to the Milky Way band.
      for (let i = 0; i < 170; i++) addStar('dust', false)
      for (let i = 0; i < 60; i++) addStar('dust', true)
      for (let i = 0; i < 32; i++) addStar('medium', false)
      for (let i = 0; i < 10; i++) addStar('medium', true)
      return stars
    }

    function createVividStars(options) {
      const brightRandom = createRandom(20261229)
      const sparkleRandom = createRandom(20261231)
      const stars = []
      const brightTotal = Math.max(0, Math.round(options?.brightStars ?? DEFAULT_SETTINGS.brightStars))
      const sparkleCount = Math.min(4, Math.floor(brightTotal / 4))
      const brightCount = Math.max(0, brightTotal - sparkleCount)

      for (let i = 0; i < brightCount; i++) stars.push(makeStar('bright', false, brightRandom))
      for (let i = 0; i < sparkleCount; i++) stars.push(makeStar('sparkle', false, sparkleRandom))
      return stars
    }

    function createStars(options) {
      return createFaintStars().concat(createVividStars(options))
    }

    function createMilkyWayLayer(width, height, dpr) {
      if (width <= 0 || height <= 0) return null
      const length = Math.hypot(width, height) * 1.8
      const bandWidth = Math.min(width, height) * 0.44
      const layer = document.createElement('canvas')
      layer.width = Math.max(1, Math.round(length * dpr))
      layer.height = Math.max(1, Math.round(bandWidth * dpr))
      const context = layer.getContext('2d')
      if (!context) return null
      context.setTransform(dpr, 0, 0, dpr, 0, 0)

      const random = createRandom(20261224)
      const density = length / (Math.hypot(width, height) * 1.25)
      const cloudCount = Math.round(44 * density)
      const dustCount = Math.round(1200 * density)
      const riftCount = Math.round(15 * density)

      context.save()
      context.translate(length / 2, bandWidth / 2)

      const band = context.createLinearGradient(0, -bandWidth / 2, 0, bandWidth / 2)
      band.addColorStop(0, 'rgba(190, 196, 206, 0)')
      band.addColorStop(0.28, 'rgba(190, 196, 206, 0.022)')
      band.addColorStop(0.5, 'rgba(214, 219, 228, 0.085)')
      band.addColorStop(0.72, 'rgba(190, 196, 206, 0.022)')
      band.addColorStop(1, 'rgba(190, 196, 206, 0)')
      context.fillStyle = band
      context.fillRect(-length / 2, -bandWidth / 2, length, bandWidth)

      // Very long, low-contrast streaks give the band a faint uneven density
      // without reading as round blobs.
      for (let i = 0; i < cloudCount; i++) {
        const x = (random() - 0.5) * length
        const y = gaussian(random) * bandWidth * 0.2
        const radius = bandWidth * (0.035 + random() * 0.075)
        const stretch = 2.2 + random() * 4.2
        const alpha = 0.005 + random() * 0.011
        context.save()
        context.translate(x, y)
        context.scale(stretch, 1)
        const cloud = context.createRadialGradient(0, 0, 0, 0, 0, radius)
        cloud.addColorStop(0, `rgba(175, 181, 192, ${alpha.toFixed(3)})`)
        cloud.addColorStop(0.55, `rgba(175, 181, 192, ${(alpha * 0.35).toFixed(3)})`)
        cloud.addColorStop(1, 'rgba(175, 181, 192, 0)')
        context.fillStyle = cloud
        context.beginPath()
        context.arc(0, 0, radius, 0, TAU)
        context.fill()
        context.restore()
      }

      // Fine dust grain inside the band.
      for (let i = 0; i < dustCount; i++) {
        const x = (random() - 0.5) * length
        const y = gaussian(random) * bandWidth * 0.24
        const radius = 0.25 + random() * 0.45
        const alpha = 0.018 + random() * 0.07
        context.fillStyle = `rgba(228, 232, 240, ${alpha.toFixed(3)})`
        context.beginPath()
        context.arc(x, y, radius, 0, TAU)
        context.fill()
      }

      // Dark rifts run along the band instead of punching round holes in it.
      context.globalCompositeOperation = 'destination-out'
      for (let lane = 0; lane < 3; lane++) {
        const baseY = (random() - 0.5) * bandWidth * 0.28
        const phase = random() * TAU
        for (let i = 0; i < riftCount; i++) {
          const x = (random() - 0.5) * length
          const y = baseY
            + Math.sin(x * 0.0035 + phase) * bandWidth * 0.04
            + gaussian(random) * bandWidth * 0.018
          const radius = bandWidth * (0.03 + random() * 0.05)
          const stretch = 4 + random() * 5
          const alpha = 0.035 + random() * 0.06
          context.save()
          context.translate(x, y)
          context.scale(stretch, 1)
          const rift = context.createRadialGradient(0, 0, 0, 0, 0, radius)
          rift.addColorStop(0, `rgba(0, 0, 0, ${alpha.toFixed(3)})`)
          rift.addColorStop(0.55, `rgba(0, 0, 0, ${(alpha * 0.45).toFixed(3)})`)
          rift.addColorStop(1, 'rgba(0, 0, 0, 0)')
          context.fillStyle = rift
          context.beginPath()
          context.arc(0, 0, radius, 0, TAU)
          context.fill()
          context.restore()
        }
      }
      context.restore()
      return layer
    }

    function buildStyle() {
      return `
/* The canvas is at z-index -1; keep the page root from hiding it. */
html:has(body[data-ds-dark-theme]) {
  background: transparent !important;
}

/* Pure black night sky. Only the dark scheme is touched. */
html body[data-ds-dark-theme] {
  background: #000 !important;
}

/* Shared tint for DSH panels that should stand apart from the sky. */
html body[data-ds-dark-theme] {
  --dsh-starry-panel: rgb(27, 27, 28);
}

/* The sidebar takes the neutral title-bar gray and lets stars show through. */
html body[data-ds-dark-theme] [class$="_sidebarCol"] {
  --dsw-specific-sidebar-fill: rgba(27, 27, 28, 0.36) !important;
  background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0) 64px) !important;
  box-shadow:
    inset -1px 0 0 rgba(255, 255, 255, 0.06),
    10px 0 32px rgba(0, 0, 0, 0.35) !important;
}

#${CANVAS_ID} {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  display: none;
  pointer-events: none;
  background: transparent;
}

html body[data-ds-dark-theme] #${CANVAS_ID} {
  display: block;
}

/* The label belongs to the sky layer, so it cannot cover ordinary UI. */
#${CONSTELLATION_LABEL_ID} {
  position: fixed;
  z-index: -1;
  display: none;
  padding: 5px 10px;
  border-radius: var(--dsw-radius-md, 8px);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0) 48%),
    rgba(27, 27, 28, 0.88);
  box-shadow:
    0 0 0 0.5px rgba(255, 255, 255, 0.14),
    0 6px 18px rgba(0, 0, 0, 0.35);
  color: var(--dsw-alias-label-primary, #f2f2f3);
  font-family: var(--dsw-font-family, system-ui, -apple-system, 'Segoe UI', sans-serif);
  font-size: 12px;
  font-weight: 500;
  line-height: 16px;
  white-space: nowrap;
  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;
}

html[data-windows-titlebar] body[data-ds-dark-theme] [class$="_frame"]::before {
  background: var(--dsh-starry-panel, rgb(27, 27, 28)) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.06),
    inset 0 -1px 0 rgba(255, 255, 255, 0.10) !important;
}

/* The conversation header is a translucent neutral top panel over the sky. */
html body[data-ds-dark-theme] [data-phase][class$="_root"] header[data-window-drag],
html body[data-ds-dark-theme] [data-phase]:has([data-conversation-content]) header[data-window-drag] {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0) 44%),
    rgba(27, 27, 28, 0.42) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04) !important;
  border-bottom-color: rgba(255, 255, 255, 0.12) !important;
}

/* The right panel stays translucent; its own surfaces inherit the neutral tint. */
html body[data-ds-dark-theme] [data-sidebar-right-panel] {
  --dsw-alias-bg-base: rgba(27, 27, 28, 0.32) !important;
}

html body[data-ds-dark-theme] [data-sidebar-right-panel][data-sidebar-right-open] {
  background-color: transparent !important;
  background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0) 72px) !important;
  box-shadow:
    inset 1px 0 0 rgba(255, 255, 255, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.05),
    -18px 0 40px rgba(0, 0, 0, 0.5) !important;
}

/* Reveal the sky through the full-page shell without touching card surfaces. */
html body[data-ds-dark-theme] #root,
html body[data-ds-dark-theme] [class$="_frame"],
html body[data-ds-dark-theme] [class$="_centerCol"],
html body[data-ds-dark-theme] [class$="_rightbarCol"],
html body[data-ds-dark-theme] [class$="_bottomRow"] {
  background: transparent !important;
}

/* The composer seat is part of the sky, not a separate gray strip at the bottom. */
html body[data-ds-dark-theme] [class*="_composerSeat"] {
  background: transparent !important;
}

/* A very light central veil keeps long answers comfortable over the stars. */
html body[data-ds-dark-theme] [data-phase][class$="_root"],
html body[data-ds-dark-theme] [data-phase]:has([data-conversation-content]) {
  background: radial-gradient(
    ellipse 62% 68% at 50% 46%,
    rgba(0, 0, 0, 0.28) 0%,
    rgba(0, 0, 0, 0.13) 55%,
    transparent 100%
  ) !important;
}

/* Input, bubbles, tabs, and selected controls share the same quiet glass. */
html body[data-ds-dark-theme] [data-composer-card] {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.04) 0%, rgba(255, 255, 255, 0) 42%),
    rgba(27, 27, 28, 0.64) !important;
  box-shadow:
    0 0 0 0.5px rgba(255, 255, 255, 0.14),
    0 10px 28px rgba(0, 0, 0, 0.32) !important;
}

html body[data-ds-dark-theme] [data-message-bubble] {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.04) 0%, rgba(255, 255, 255, 0) 44%),
    rgba(27, 27, 28, 0.58) !important;
  box-shadow:
    0 0 0 0.5px rgba(255, 255, 255, 0.12),
    0 6px 18px rgba(0, 0, 0, 0.24) !important;
}

html body[data-ds-dark-theme] [data-conversation-tabs] [role="tab"] {
  border-radius: var(--dsw-radius-sm);
}

html body[data-ds-dark-theme] [role="tab"][aria-selected="true"],
html body[data-ds-dark-theme] button[aria-pressed="true"] {
  background: rgba(27, 27, 28, 0.55) !important;
  box-shadow: inset 0 0 0 0.5px rgba(255, 255, 255, 0.12) !important;
}

html body[data-ds-dark-theme] [data-conversation-tabs] [role="tab"][aria-selected="true"] {
  background: rgba(27, 27, 28, 0.36) !important;
}

html body[data-ds-dark-theme] [data-conversation-tabs] [role="tab"]:not([aria-selected="true"]):hover {
  background: rgba(255, 255, 255, 0.045) !important;
  box-shadow: inset 0 0 0 0.5px rgba(255, 255, 255, 0.07) !important;
}

/* The plugin page settings card uses the host's own theme tokens. */
.dsh-starry-sky-settings {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 620px;
  color: var(--dsw-alias-label-primary);
}

.dsh-starry-sky-settings__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.dsh-starry-sky-settings__title {
  font-size: 13px;
  line-height: 20px;
  font-weight: 600;
}

.dsh-starry-sky-settings__hint {
  margin-top: 2px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 16px;
}

.dsh-starry-sky-settings__panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-lg, 16px);
  background: var(--dsw-alias-bg-layer-1);
}

.dsh-starry-sky-settings__item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.dsh-starry-sky-settings__line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.dsh-starry-sky-settings__label {
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  line-height: 18px;
}

.dsh-starry-sky-settings__segments {
  display: inline-flex;
  flex-wrap: wrap;
  align-self: flex-start;
  gap: 2px;
  padding: 2px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsw-alias-bg-layer-2);
}

.dsh-starry-sky-settings__segments.is-disabled {
  opacity: 0.5;
  pointer-events: none;
}

.dsh-starry-sky-settings__segment {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px 10px;
  border-radius: calc(var(--dsw-radius-sm, 8px) - 2px);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 16px;
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
}

.dsh-starry-sky-settings__segment input {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  opacity: 0;
  pointer-events: none;
}

.dsh-starry-sky-settings__segment:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}

.dsh-starry-sky-settings__segment.is-selected {
  background: var(--dsw-alias-bg-layer-1);
  box-shadow:
    0 0 0 0.5px var(--dsw-alias-border-l2),
    0 1px 2px rgba(0, 0, 0, 0.18);
  color: var(--dsw-alias-label-primary);
}

.dsh-starry-sky-settings__segment:has(input:focus-visible) {
  outline: 1.5px solid var(--dsw-alias-brand-primary);
  outline-offset: 1px;
}

.dsh-starry-sky-settings__note {
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 16px;
}

.dsh-starry-sky-settings__value {
  flex: none;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 18px;
  font-variant-numeric: tabular-nums;
}

.dsh-starry-sky-settings__range {
  width: 100%;
  margin: 0;
  accent-color: var(--dsw-alias-brand-primary);
  cursor: pointer;
}

.dsh-starry-sky-settings__range:disabled {
  cursor: default;
  opacity: 0.5;
}

.dsh-starry-sky-settings__divider {
  height: 1px;
  margin: 2px 0;
  background: var(--dsw-alias-border-l1);
}

.dsh-starry-sky-settings__toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  line-height: 18px;
  cursor: pointer;
}

.dsh-starry-sky-settings__toggle input {
  margin: 0;
  accent-color: var(--dsw-alias-brand-primary);
}

.dsh-starry-sky-settings__reset {
  flex: none;
  padding: 4px 9px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm, 8px);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 11px;
  line-height: 16px;
  cursor: pointer;
}

.dsh-starry-sky-settings__reset:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
`
    }

    function SettingsPanel({ t, view }) {
      const settings = useSyncExternalStore(subscribeSettings, getSettings, getSettings)
      const fallback = SETTINGS_LABELS.ru
      const tr = (key) => {
        if (typeof t === 'function') {
          const translated = t(key)
          if (typeof translated === 'string' && translated !== key) return translated
        }
        return fallback[key] ?? key
      }

      if (view !== 'page') return h('span', null, tr('summary'))

      const rangeRow = (key, value, min, max, step, format, disabled = false) => {
        const id = `dsh-starry-sky-setting-${key}`
        return h('div', { key, className: 'dsh-starry-sky-settings__item' },
          h('div', { className: 'dsh-starry-sky-settings__line' },
            h('label', { htmlFor: id, className: 'dsh-starry-sky-settings__label' }, tr(key)),
            h('span', { className: 'dsh-starry-sky-settings__value' }, format(value)),
          ),
          h('input', {
            id,
            className: 'dsh-starry-sky-settings__range',
            type: 'range',
            min,
            max,
            step,
            value,
            disabled,
            onChange: event => updateSettings({ [key]: Number(event.target.value) }),
          }),
        )
      }

      const toggleRow = (key) => h('label', {
        key,
        htmlFor: `dsh-starry-sky-setting-${key}`,
        className: 'dsh-starry-sky-settings__toggle',
      },
      h('input', {
        id: `dsh-starry-sky-setting-${key}`,
        type: 'checkbox',
        checked: settings[key],
        onChange: event => updateSettings({ [key]: event.target.checked }),
      }),
      h('span', null, tr(key)))

      const choiceRow = (key, value, options, disabled = false, noteKey = null) => h('div', {
        className: 'dsh-starry-sky-settings__item',
      },
      h('div', {
        id: `dsh-starry-sky-setting-${key}`,
        className: 'dsh-starry-sky-settings__label',
      }, tr(key)),
      h('div', {
        className: `dsh-starry-sky-settings__segments${disabled ? ' is-disabled' : ''}`,
        role: 'radiogroup',
        'aria-labelledby': `dsh-starry-sky-setting-${key}`,
        'aria-describedby': noteKey === null
          ? undefined
          : `dsh-starry-sky-setting-${key}-note`,
        'aria-disabled': disabled || undefined,
      },
      options.map(([option, labelKey]) => h('label', {
        key: option,
        className: `dsh-starry-sky-settings__segment${value === option ? ' is-selected' : ''}`,
      },
      h('input', {
        type: 'radio',
        name: `dsh-starry-sky-${key}`,
        value: option,
        checked: value === option,
        disabled,
        onChange: () => updateSettings({ [key]: option }),
      }),
      h('span', null, tr(labelKey))))),
      noteKey === null
        ? null
        : h('div', {
          id: `dsh-starry-sky-setting-${key}-note`,
          className: 'dsh-starry-sky-settings__note',
        }, tr(noteKey)),
      )

      const motionRow = choiceRow(
        'motionMode',
        settings.motionMode,
        [['polar', 'motionPolar'], ['chaotic', 'motionChaotic']],
        false,
        'motionHint',
      )
      const meteorCountRow = choiceRow(
        'meteorCount',
        settings.meteorCount,
        [[1, 'meteorCountLow'], [3, 'meteorCountMedium'], [7, 'meteorCountHigh']],
        !settings.meteors,
        'meteorCountHint',
      )
      const meteorModeRow = choiceRow(
        'meteorMode',
        settings.meteorMode,
        [['low', 'meteorFreqLow'], ['medium', 'meteorFreqMedium'], ['high', 'meteorFreqHigh']],
        !settings.meteors,
        'meteorFreqHint',
      )

      return h('div', { className: 'dsh-starry-sky-settings' },
        h('div', { className: 'dsh-starry-sky-settings__head' },
          h('div', null,
            h('div', { className: 'dsh-starry-sky-settings__title' }, tr('title')),
            h('div', { className: 'dsh-starry-sky-settings__hint' }, tr('hint')),
          ),
          h('button', {
            type: 'button',
            className: 'dsh-starry-sky-settings__reset',
            onClick: () => resetSettings(),
          }, tr('reset')),
        ),
        h('div', { className: 'dsh-starry-sky-settings__panel' },
          rangeRow('brightStars', settings.brightStars, 0, 20, 1, value => String(value)),
          rangeRow('brightness', settings.brightness, 0.5, 1.5, 0.05, value => `${Math.round(value * 100)}%`),
          rangeRow('twinkle', settings.twinkle, 0, 2, 0.05, value => `${Math.round(value * 100)}%`),
          motionRow,
          rangeRow('movement', settings.movement, 0, 2, 0.05, value => `${Math.round(value * 100)}%`),
          h('div', { className: 'dsh-starry-sky-settings__divider', 'aria-hidden': true }),
          toggleRow('constellations'),
          rangeRow(
            'constellationCount',
            settings.constellationCount,
            0,
            10,
            1,
            value => String(value),
            !settings.constellations,
          ),
          toggleRow('meteors'),
          meteorCountRow,
          meteorModeRow,
          rangeRow(
            'meteorSpeed',
            settings.meteorSpeed,
            0.5,
            2,
            0.05,
            value => `${Math.round(value * 100)}%`,
            !settings.meteors,
          ),
          toggleRow('milkyWay'),
          toggleRow('parallax'),
        ),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(
          () => {
            const removeRussian = ctx.locale.register(SETTINGS_LOCALE, 'ru', SETTINGS_LABELS.ru)
            const removeEnglish = ctx.locale.register(SETTINGS_LOCALE, 'en', SETTINGS_LABELS.en)
            return () => {
              removeRussian()
              removeEnglish()
            }
          },
          'starry-sky: settings locale',
        )
        ctx.effect(
          () => ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
            name: 'plugins.bundle.config',
            key: '@local/dsh-starry-sky',
            locale: SETTINGS_LOCALE,
          }, SettingsPanel)),
          'starry-sky: settings panel',
        )
        ctx.effect(() => {
          const style = document.createElement('style')
          style.id = STYLE_ID
          style.dataset.source = STYLE_SOURCE
          style.textContent = buildStyle()
          document.head.append(style)

          if (!document.body) {
            return () => style.remove()
          }

          const canvas = document.createElement('canvas')
          canvas.id = CANVAS_ID
          canvas.setAttribute('aria-hidden', 'true')
          document.body.prepend(canvas)
          const context = canvas.getContext('2d', { alpha: true })
          if (!context) {
            return () => {
              canvas.remove()
              style.remove()
            }
          }

          const constellationLabel = document.createElement('div')
          constellationLabel.id = CONSTELLATION_LABEL_ID
          constellationLabel.setAttribute('aria-hidden', 'true')
          document.body.append(constellationLabel)

          let currentSettings = getSettings()
          let stars = createStars(currentSettings)
          let milkyWayLayer = null
          let milkyWayTimer = 0
          const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
          let sprites = new Map()
          let width = 0
          let height = 0
          let dpr = 0
          let simTime = 0
          let raf = 0
          let staticRaf = 0
          let running = false
          let lastFrame = 0
          let parallaxX = 0
          let parallaxY = 0
          let pointerTargetX = 0
          let pointerTargetY = 0
          let pointerClientX = null
          let pointerClientY = null
          let constellationHits = []
          let labelWidth = 0
          let labelHeight = 0
          let labelText = ''
          let earthHoverProgress = 0
          let earthHoverTarget = 0
          let betelgeuseHoverProgress = 0
          let betelgeuseHoverTarget = 0
          let betelgeuseHit = null
          let polarisHoverProgress = 0
          let polarisHoverTarget = 0
          let skyRotation = 0
          let activeMeteors = []
          let nextMeteorAt = meteorDelay(meteorConfig(currentSettings.meteorMode), true)

          const isDark = () => document.body?.hasAttribute('data-ds-dark-theme') === true

          const spriteFor = (star) => {
            const key = `${star.kind}:${star.colorIndex}`
            let sprite = sprites.get(key)
            if (!sprite) {
              sprite = createSprite(star.kind, star.colorIndex, dpr)
              sprites.set(key, sprite)
            }
            return sprite
          }

          const cancelMilkyWayRefresh = () => {
            if (milkyWayTimer !== 0) {
              window.clearTimeout(milkyWayTimer)
              milkyWayTimer = 0
            }
          }

          const resize = () => {
            const nextWidth = Math.max(1, window.innerWidth)
            const nextHeight = Math.max(1, window.innerHeight)
            const nextDpr = Math.min(window.devicePixelRatio || 1, 2)
            if (nextWidth === width && nextHeight === height && nextDpr === dpr) return false
            if (nextDpr !== dpr) sprites = new Map()
            width = nextWidth
            height = nextHeight
            dpr = nextDpr
            canvas.width = Math.round(width * dpr)
            canvas.height = Math.round(height * dpr)
            context.setTransform(dpr, 0, 0, dpr, 0, 0)
            context.imageSmoothingEnabled = true
            if (!currentSettings.milkyWay || !isDark()) {
              cancelMilkyWayRefresh()
              milkyWayLayer = null
            } else if (milkyWayLayer === null) {
              milkyWayLayer = createMilkyWayLayer(width, height, dpr)
            } else {
              cancelMilkyWayRefresh()
              milkyWayTimer = window.setTimeout(() => {
                milkyWayTimer = 0
                if (!currentSettings.milkyWay || !isDark()) return
                milkyWayLayer = createMilkyWayLayer(width, height, dpr)
                render(simTime)
              }, 160)
            }
            return true
          }

          const shouldAnimate = () => isDark() && !reducedMotion.matches && !document.hidden

          const drawConstellations = (time) => {
            if (width === 0 || height === 0) return
            const brightness = currentSettings.brightness
            const twinkleFactor = currentSettings.twinkle
            const movement = currentSettings.movement
            const lineAlpha = Math.min(0.32, 0.22 * brightness)
            const parallaxOffsetX = currentSettings.parallax
              ? parallaxX * width * PARALLAX_X * CONSTELLATION_PARALLAX
              : 0
            const parallaxOffsetY = currentSettings.parallax
              ? parallaxY * height * PARALLAX_Y * CONSTELLATION_PARALLAX
              : 0
            const poleX = POLARIS.x * width
            const poleY = POLARIS.y * height
            const rotationCos = Math.cos(skyRotation)
            const rotationSin = Math.sin(skyRotation)
            const starHoverEase = reducedMotion.matches ? 1 : 0.32

            context.save()
            for (const group of CONSTELLATIONS.slice(0, currentSettings.constellationCount)) {
              const swayX = Math.sin(time * 0.02 + group.phase) * 0.006 * movement
              const swayY = Math.cos(time * 0.017 + group.phase) * 0.004 * movement
              const points = group.stars.map(([localX, localY, colorIndex, size, phase], index) => {
                const baseX = (group.x + localX * group.width + swayX) * width
                const baseY = (group.y + localY * group.height + swayY) * height
                const dx = baseX - poleX
                const dy = baseY - poleY
                return {
                  x: poleX + dx * rotationCos - dy * rotationSin + parallaxOffsetX,
                  y: poleY + dx * rotationSin + dy * rotationCos + parallaxOffsetY,
                  colorIndex,
                  size,
                  phase,
                  index,
                }
              })

              context.globalAlpha = 1
              context.strokeStyle = `rgba(205, 213, 228, ${lineAlpha.toFixed(3)})`
              context.lineWidth = 0.55
              context.lineCap = 'round'
              context.beginPath()
              for (const [from, to] of group.links) {
                const start = points[from]
                const end = points[to]
                context.moveTo(start.x, start.y)
                context.lineTo(end.x, end.y)
              }
              context.stroke()

              for (const point of points) {
                const isBetelgeuse = group.id === BETELGEUSE.groupId
                  && point.index === BETELGEUSE.starIndex
                const hitRadius = isBetelgeuse
                  ? BETELGEUSE_HIT_RADIUS
                  : Math.max(10, point.size * 0.7)
                constellationHits.push({
                  x: point.x,
                  y: point.y,
                  radius: hitRadius,
                  groupId: isBetelgeuse ? 'betelgeuse' : group.id,
                })
                const wave = 0.5 + 0.5 * Math.sin(time * twinkleFactor * group.twinkle + point.phase)
                let drawSize = point.size
                let alphaScale = 1
                if (isBetelgeuse) {
                  const pointerOver = pointerClientX !== null
                    && pointerClientY !== null
                    && (pointerClientX - point.x) * (pointerClientX - point.x)
                      + (pointerClientY - point.y) * (pointerClientY - point.y)
                      <= hitRadius * hitRadius
                  betelgeuseHoverTarget = pointerOver ? 1 : 0
                  betelgeuseHoverProgress += (betelgeuseHoverTarget - betelgeuseHoverProgress) * starHoverEase
                  drawSize = point.size * (1 + BETELGEUSE_HOVER_GROWTH * betelgeuseHoverProgress)
                  alphaScale = 1 + 0.12 * betelgeuseHoverProgress
                  betelgeuseHit = {
                    x: point.x,
                    y: point.y,
                    radius: hitRadius,
                  }
                }
                context.globalAlpha = Math.min(1, (0.62 + 0.33 * wave) * brightness * alphaScale)
                context.drawImage(
                  spriteFor({ kind: 'medium', colorIndex: point.colorIndex }),
                  point.x - drawSize / 2,
                  point.y - drawSize / 2,
                  drawSize,
                  drawSize,
                )
              }
            }
            context.restore()
          }

          const earthScreenPosition = () => {
            const poleX = POLARIS.x * width
            const poleY = POLARIS.y * height
            const baseX = EARTH.x * width
            const baseY = EARTH.y * height
            const dx = baseX - poleX
            const dy = baseY - poleY
            const rotationCos = Math.cos(skyRotation)
            const rotationSin = Math.sin(skyRotation)
            const parallaxOffsetX = currentSettings.parallax
              ? parallaxX * width * PARALLAX_X * EARTH.depth
              : 0
            const parallaxOffsetY = currentSettings.parallax
              ? parallaxY * height * PARALLAX_Y * EARTH.depth
              : 0
            return {
              x: poleX + dx * rotationCos - dy * rotationSin + parallaxOffsetX,
              y: poleY + dx * rotationSin + dy * rotationCos + parallaxOffsetY,
            }
          }

          const drawEarth = (time) => {
            const { x, y } = earthScreenPosition()
            const pointerOver = pointerClientX !== null
              && pointerClientY !== null
              && (pointerClientX - x) * (pointerClientX - x)
                + (pointerClientY - y) * (pointerClientY - y) <= EARTH_HIT_RADIUS * EARTH_HIT_RADIUS
            earthHoverTarget = pointerOver ? 1 : 0
            const hoverEase = reducedMotion.matches ? 1 : 0.32
            earthHoverProgress += (earthHoverTarget - earthHoverProgress) * hoverEase
            const scale = 1 + HOVER_GROWTH * earthHoverProgress
            const wave = 0.5 + 0.5 * Math.sin(time * currentSettings.twinkle * 0.35 + EARTH.phase)
            const alpha = Math.min(
              1,
              (0.78 + 0.14 * wave) * currentSettings.brightness * (1 + 0.12 * earthHoverProgress),
            )
            const haloRadius = 11 * scale
            const coreRadius = 1.7 * scale

            context.save()
            context.globalAlpha = alpha
            const halo = context.createRadialGradient(x, y, 0, x, y, haloRadius)
            halo.addColorStop(0, 'rgba(180, 216, 255, 0.55)')
            halo.addColorStop(0.35, 'rgba(140, 190, 255, 0.22)')
            halo.addColorStop(1, 'rgba(110, 160, 255, 0)')
            context.fillStyle = halo
            context.beginPath()
            context.arc(x, y, haloRadius, 0, TAU)
            context.fill()
            context.fillStyle = 'rgba(226, 241, 255, 0.98)'
            context.beginPath()
            context.arc(x, y, coreRadius, 0, TAU)
            context.fill()
            context.restore()

            constellationHits.push({
              x,
              y,
              radius: EARTH_HIT_RADIUS,
              groupId: 'earth',
            })
          }

          const isPointerOverEarth = () => {
            if (width <= 0 || height <= 0 || pointerClientX === null || pointerClientY === null) {
              return false
            }
            const { x, y } = earthScreenPosition()
            const dx = pointerClientX - x
            const dy = pointerClientY - y
            return dx * dx + dy * dy <= EARTH_HIT_RADIUS * EARTH_HIT_RADIUS
          }

          const isPointerOverPolaris = () => {
            if (width <= 0 || height <= 0 || pointerClientX === null || pointerClientY === null) {
              return false
            }
            const dx = pointerClientX - POLARIS.x * width
            const dy = pointerClientY - POLARIS.y * height
            return dx * dx + dy * dy <= POLARIS_HIT_RADIUS * POLARIS_HIT_RADIUS
          }

          const isPointerOverBetelgeuse = () => {
            if (betelgeuseHit === null || pointerClientX === null || pointerClientY === null) {
              return false
            }
            const dx = pointerClientX - betelgeuseHit.x
            const dy = pointerClientY - betelgeuseHit.y
            return dx * dx + dy * dy <= betelgeuseHit.radius * betelgeuseHit.radius
          }

          const isPointerOverScaledStar = () => (
            isPointerOverEarth()
            || isPointerOverPolaris()
            || isPointerOverBetelgeuse()
          )

          const hasScaledStarHover = () => (
            earthHoverTarget === 1
            || earthHoverProgress > 0.001
            || betelgeuseHoverTarget === 1
            || betelgeuseHoverProgress > 0.001
            || polarisHoverTarget === 1
            || polarisHoverProgress > 0.001
          )

          const constellationName = (id) => {
            const name = CONSTELLATION_NAMES[id]
            return name ? ctx.locale.resolveText(name) : id
          }

          const hideConstellationLabel = () => {
            if (constellationLabel.style.display !== 'none') {
              constellationLabel.style.display = 'none'
            }
          }

          const updateConstellationHover = () => {
            if (
              !isDark()
              || pointerClientX === null
              || pointerClientY === null
            ) {
              hideConstellationLabel()
              return
            }

            let hovered = null
            let nearest = Infinity
            for (const hit of constellationHits) {
              const dx = pointerClientX - hit.x
              const dy = pointerClientY - hit.y
              const distance = dx * dx + dy * dy
              if (distance <= hit.radius * hit.radius && distance < nearest) {
                hovered = hit
                nearest = distance
              }
            }
            if (hovered === null) {
              hideConstellationLabel()
              return
            }

            const name = constellationName(hovered.groupId)
            if (labelText !== name) {
              labelText = name
              constellationLabel.textContent = name
              labelWidth = 0
            }
            constellationLabel.style.display = 'block'
            if (labelWidth === 0) {
              labelWidth = constellationLabel.offsetWidth
              labelHeight = constellationLabel.offsetHeight
            }

            const half = labelWidth / 2
            const left = Math.min(
              window.innerWidth - half - 8,
              Math.max(half + 8, hovered.x),
            )
            const above = hovered.y - 14 - labelHeight >= 8
            const top = above
              ? hovered.y - 14
              : Math.min(window.innerHeight - labelHeight - 8, hovered.y + 14)
            constellationLabel.style.left = `${left}px`
            constellationLabel.style.top = `${top}px`
            constellationLabel.style.transform = above
              ? 'translate(-50%, -100%)'
              : 'translate(-50%, 0)'
          }

          const spawnMeteorSeries = (count) => {
            const total = Math.max(1, Math.round(count))
            let startDelay = 0
            for (let i = 0; i < total; i++) {
              const direction = Math.random() < 0.5 ? 1 : -1
              const x = direction > 0
                ? Math.random() * 0.32
                : 0.68 + Math.random() * 0.32
              const y = 0.07 + Math.random() * 0.25
              const angle = (22 + Math.random() * 18) * Math.PI / 180
              const baseSpeed = 0.14 + Math.random() * 0.1
              const speed = baseSpeed * currentSettings.meteorSpeed
              const life = 1.6 + Math.random() * 1.0
              const tail = 0.09 + Math.random() * 0.08
              const opacity = 0.68 + Math.random() * 0.24
              activeMeteors.push({
                x,
                y,
                direction,
                angle,
                baseSpeed,
                speed,
                life,
                tail,
                opacity,
                age: -startDelay,
              })
              if (i < total - 1) {
                startDelay += life + METEOR_STAR_GAP_MIN
                  + Math.random() * (METEOR_STAR_GAP_MAX - METEOR_STAR_GAP_MIN)
              }
            }
          }

          const drawMeteor = (meteor) => {
            const progress = meteor.age / meteor.life
            if (progress <= 0 || progress >= 1) return
            const visibility = smoothstep(0, 0.22, progress)
              * (1 - smoothstep(0.45, 1, progress))
            if (visibility < 0.01) return

            const minDimension = Math.min(width, height)
            const distance = meteor.speed * minDimension * meteor.age
            const dx = Math.cos(meteor.angle) * meteor.direction
            const dy = Math.sin(meteor.angle)
            const headX = meteor.x * width + dx * distance
            const headY = meteor.y * height + dy * distance
            const tailGrow = 0.35 + 0.65 * smoothstep(0, 0.4, progress)
            const tailLength = Math.min(distance, minDimension * meteor.tail) * tailGrow
            const tailX = headX - dx * tailLength
            const tailY = headY - dy * tailLength
            const intensity = clamp(currentSettings.brightness, 0.55, 1.25) * meteor.opacity

            context.save()
            context.globalCompositeOperation = 'lighter'
            context.globalAlpha = Math.min(1, visibility * intensity)
            context.lineCap = 'round'

            const trail = context.createLinearGradient(tailX, tailY, headX, headY)
            trail.addColorStop(0, 'rgba(155, 180, 235, 0)')
            trail.addColorStop(0.5, 'rgba(175, 198, 245, 0.12)')
            trail.addColorStop(0.82, 'rgba(205, 222, 255, 0.38)')
            trail.addColorStop(1, 'rgba(244, 248, 255, 0.92)')
            context.strokeStyle = trail
            context.shadowColor = 'rgba(160, 188, 240, 0.45)'
            context.shadowBlur = 6
            context.lineWidth = 1.15
            context.beginPath()
            context.moveTo(tailX, tailY)
            context.lineTo(headX, headY)
            context.stroke()
            context.shadowBlur = 0

            const glow = context.createRadialGradient(headX, headY, 0, headX, headY, 5.4)
            glow.addColorStop(0, 'rgba(255, 255, 255, 0.82)')
            glow.addColorStop(0.32, 'rgba(210, 226, 255, 0.32)')
            glow.addColorStop(1, 'rgba(180, 202, 255, 0)')
            context.fillStyle = glow
            context.beginPath()
            context.arc(headX, headY, 5.4, 0, TAU)
            context.fill()
            context.fillStyle = 'rgba(255, 255, 255, 0.92)'
            context.beginPath()
            context.arc(headX, headY, 0.95, 0, TAU)
            context.fill()
            context.restore()
          }

          const render = (time) => {
            if (width === 0 || height === 0) return
            context.clearRect(0, 0, width, height)
            constellationHits = []
            betelgeuseHit = null
            if (!currentSettings.constellations || currentSettings.constellationCount <= ORION_INDEX) {
              betelgeuseHoverTarget = 0
              betelgeuseHoverProgress = 0
            }
            const brightness = currentSettings.brightness
            const twinkleFactor = currentSettings.twinkle
            const starParallaxX = currentSettings.parallax ? parallaxX * width * PARALLAX_X : 0
            const starParallaxY = currentSettings.parallax ? parallaxY * height * PARALLAX_Y : 0

            if (milkyWayLayer !== null) {
              const bandLength = Math.hypot(width, height) * 1.8
              const bandWidth = Math.min(width, height) * 0.44
              const bandAngle = Math.atan2(-0.72 * height, width)
              const poleX = POLARIS.x * width
              const poleY = POLARIS.y * height
              context.save()
              context.globalAlpha = Math.min(1, brightness)
              context.translate(poleX, poleY)
              context.rotate(skyRotation)
              context.translate(-poleX, -poleY)
              context.translate(width / 2, height / 2)
              context.rotate(bandAngle)
              context.drawImage(
                milkyWayLayer,
                -bandLength / 2,
                -bandWidth / 2,
                bandLength,
                bandWidth,
              )
              context.restore()
            }
            if (currentSettings.constellations) drawConstellations(time)

            for (const star of stars) {
              const wave = 0.5 + 0.5 * Math.sin(time * twinkleFactor * star.twinkleSpeed + star.phase)
              const alpha = Math.min(1, star.baseAlpha * (star.floor + (1 - star.floor) * wave) * brightness)
              if (alpha < 0.015) continue
              const size = KINDS[star.kind].size * star.scale
              const depth = STAR_DEPTH[star.kind] ?? 0.5
              context.globalAlpha = alpha
              context.drawImage(
                spriteFor(star),
                star.x * width + starParallaxX * depth - size / 2,
                star.y * height + starParallaxY * depth - size / 2,
                size,
                size,
              )
            }
            context.globalAlpha = 1

            drawEarth(time)

            // Polaris marks the slow rotation center of the sky.
            const polarisWave = 0.5 + 0.5 * Math.sin(time * twinkleFactor * 0.55 + 0.6)
            const polarisOver = pointerClientX !== null
              && pointerClientY !== null
              && (pointerClientX - POLARIS.x * width) * (pointerClientX - POLARIS.x * width)
                + (pointerClientY - POLARIS.y * height) * (pointerClientY - POLARIS.y * height)
                <= POLARIS_HIT_RADIUS * POLARIS_HIT_RADIUS
            polarisHoverTarget = polarisOver ? 1 : 0
            const polarisHoverEase = reducedMotion.matches ? 1 : 0.32
            polarisHoverProgress += (polarisHoverTarget - polarisHoverProgress) * polarisHoverEase
            const polarisSize = 28 * (1 + HOVER_GROWTH * polarisHoverProgress)
            context.globalAlpha = Math.min(
              1,
              (0.72 + 0.22 * polarisWave) * brightness * (1 + 0.12 * polarisHoverProgress),
            )
            context.drawImage(
              spriteFor({ kind: 'sparkle', colorIndex: 3 }),
              POLARIS.x * width - polarisSize / 2,
              POLARIS.y * height - polarisSize / 2,
              polarisSize,
              polarisSize,
            )
            context.globalAlpha = 1
            constellationHits.push({
              x: POLARIS.x * width,
              y: POLARIS.y * height,
              radius: POLARIS_HIT_RADIUS,
              groupId: 'polaris',
            })

            if (currentSettings.meteors && shouldAnimate()) {
              for (const meteor of activeMeteors) drawMeteor(meteor)
            }
            updateConstellationHover()
          }

          const advanceChaoticDrift = (dt) => {
            const movement = currentSettings.movement
            if (movement <= 0 || width <= 0 || height <= 0) return
            const minDimension = Math.min(width, height)
            for (const star of stars) {
              if (simTime >= star.driftNextTurnAt) {
                star.driftTargetAngle = Math.random() * TAU
                star.driftTargetSpeed = star.driftBaseSpeed * (0.55 + Math.random() * 0.7)
                star.driftNextTurnAt = simTime
                  + CHAOTIC_TURN_CHANGE_MIN
                  + Math.random() * (CHAOTIC_TURN_CHANGE_MAX - CHAOTIC_TURN_CHANGE_MIN)
              }
              const turn = Math.atan2(
                Math.sin(star.driftTargetAngle - star.driftAngle),
                Math.cos(star.driftTargetAngle - star.driftAngle),
              )
              const maxTurn = star.driftTurn * movement * dt
              star.driftAngle += clamp(turn, -maxTurn, maxTurn)
              star.driftSpeed += (star.driftTargetSpeed - star.driftSpeed) * Math.min(1, dt * 0.8)
              const distance = star.driftSpeed * movement * minDimension * dt
              star.x += (Math.cos(star.driftAngle) * distance) / width
              star.y += (Math.sin(star.driftAngle) * distance) / height
              if (star.x > 1.03) star.x -= 1.06
              else if (star.x < -0.03) star.x += 1.06
              if (star.y > 1.03) star.y -= 1.06
              else if (star.y < -0.03) star.y += 1.06
            }
          }

          const advance = (dt) => {
            simTime += dt
            if (width <= 0 || height <= 0) return

            if (currentSettings.motionMode === 'polar') {
              const rotation = SKY_ROTATION_RAD_PER_SECOND * currentSettings.movement * dt
              skyRotation = (skyRotation + rotation) % TAU
              const rotationCos = Math.cos(rotation)
              const rotationSin = Math.sin(rotation)
              const poleX = POLARIS.x * width
              const poleY = POLARIS.y * height
              for (const star of stars) {
                const dx = star.x * width - poleX
                const dy = star.y * height - poleY
                const rotatedX = dx * rotationCos - dy * rotationSin
                const rotatedY = dx * rotationSin + dy * rotationCos
                star.x = (poleX + rotatedX) / width
                star.y = (poleY + rotatedY) / height
                if (star.x > 1.03) star.x -= 1.06
                else if (star.x < -0.03) star.x += 1.06
                if (star.y > 1.03) star.y -= 1.06
                else if (star.y < -0.03) star.y += 1.06
              }
            } else {
              advanceChaoticDrift(dt)
            }

            const parallaxEase = Math.min(1, dt * 4.5)
            const targetX = currentSettings.parallax ? pointerTargetX : 0
            const targetY = currentSettings.parallax ? pointerTargetY : 0
            parallaxX += (targetX - parallaxX) * parallaxEase
            parallaxY += (targetY - parallaxY) * parallaxEase

            if (currentSettings.meteors) {
              if (activeMeteors.length > 0) {
                for (const meteor of activeMeteors) meteor.age += dt
                activeMeteors = activeMeteors.filter(meteor => meteor.age < meteor.life)
                if (activeMeteors.length === 0) {
                  nextMeteorAt = simTime
                    + meteorDelay(meteorConfig(currentSettings.meteorMode), false)
                }
              } else if (simTime >= nextMeteorAt) {
                spawnMeteorSeries(currentSettings.meteorCount)
              }
            } else if (activeMeteors.length > 0) {
              activeMeteors = []
            }
          }

          const start = () => {
            if (running || !shouldAnimate()) return
            running = true
            lastFrame = 0
            raf = window.requestAnimationFrame(frame)
          }

          const stop = () => {
            running = false
            if (raf !== 0) {
              window.cancelAnimationFrame(raf)
              raf = 0
            }
          }

          const requestStaticRender = () => {
            if (running || staticRaf !== 0 || !isDark() || document.hidden) return
            staticRaf = window.requestAnimationFrame(() => {
              staticRaf = 0
              if (isDark() && !document.hidden) render(simTime)
            })
          }

          const frame = (now) => {
            raf = 0
            if (!running) return
            if (!shouldAnimate()) {
              stop()
              return
            }
            if (lastFrame === 0) lastFrame = now
            const elapsed = now - lastFrame
            if (elapsed >= FRAME_MS - 0.5) {
              const dt = Math.min(elapsed / 1000, 0.1)
              lastFrame = now
              advance(dt)
              render(simTime)
            }
            raf = window.requestAnimationFrame(frame)
          }

          const sync = () => {
            if (!isDark()) {
              stop()
              cancelMilkyWayRefresh()
              milkyWayLayer = null
              hideConstellationLabel()
              return
            }
            resize()
            if (currentSettings.milkyWay && milkyWayLayer === null) {
              milkyWayLayer = createMilkyWayLayer(width, height, dpr)
            }
            if (shouldAnimate()) {
              render(simTime)
              start()
            } else {
              stop()
              render(simTime)
            }
          }

          const onResize = () => {
            if (!isDark()) return
            if (resize()) render(simTime)
          }

          const onPointerMove = (event) => {
            pointerClientX = event.clientX
            pointerClientY = event.clientY
            pointerTargetX = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1
            pointerTargetY = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1
            updateConstellationHover()
            if (
              !running
              && (isPointerOverScaledStar() || hasScaledStarHover())
            ) {
              requestStaticRender()
            }
          }
          const resetPointerTarget = () => {
            pointerTargetX = 0
            pointerTargetY = 0
          }
          const resetPointer = () => {
            resetPointerTarget()
            pointerClientX = null
            pointerClientY = null
            hideConstellationLabel()
            if (hasScaledStarHover()) {
              requestStaticRender()
            }
          }
          const onWindowMouseOut = (event) => {
            if (event.relatedTarget === null) resetPointer()
          }

          const applySettings = (next, previous) => {
            currentSettings = next
            if (next.meteorSpeed !== previous.meteorSpeed) {
              for (const meteor of activeMeteors) {
                if (meteor.age <= 0) {
                  meteor.speed = meteor.baseSpeed * next.meteorSpeed
                }
              }
            }
            if (next.brightStars !== previous.brightStars) {
              const faint = stars.filter(star => star.kind === 'dust' || star.kind === 'medium')
              const vivid = createVividStars(next)
              if (width > 0 && height > 0) {
                const poleX = POLARIS.x * width
                const poleY = POLARIS.y * height
                const rotationCos = Math.cos(skyRotation)
                const rotationSin = Math.sin(skyRotation)
                for (const star of vivid) {
                  const dx = star.x * width - poleX
                  const dy = star.y * height - poleY
                  star.x = (poleX + dx * rotationCos - dy * rotationSin) / width
                  star.y = (poleY + dx * rotationSin + dy * rotationCos) / height
                  if (star.x > 1.03) star.x -= 1.06
                  else if (star.x < -0.03) star.x += 1.06
                  if (star.y > 1.03) star.y -= 1.06
                  else if (star.y < -0.03) star.y += 1.06
                }
              }
              stars = faint.concat(vivid)
            }
            if (next.milkyWay !== previous.milkyWay) {
              cancelMilkyWayRefresh()
              milkyWayLayer = next.milkyWay && isDark()
                ? createMilkyWayLayer(width, height, dpr)
                : null
            }
            if (next.meteors !== previous.meteors) {
              activeMeteors = []
              if (next.meteors) {
                nextMeteorAt = simTime + meteorDelay(meteorConfig(next.meteorMode), true)
              }
            } else if (
              next.meteors
              && next.meteorMode !== previous.meteorMode
              && activeMeteors.length === 0
            ) {
              nextMeteorAt = simTime
                + meteorDelay(meteorConfig(next.meteorMode), false)
            }
            if (next.parallax !== previous.parallax && !next.parallax) {
              resetPointerTarget()
            }
            render(simTime)
          }

          const themeObserver = new MutationObserver(sync)
          themeObserver.observe(document.body, {
            attributes: true,
            attributeFilter: ['data-ds-dark-theme'],
          })
          const onMotionChange = () => sync()
          const onVisibilityChange = () => sync()
          window.addEventListener('resize', onResize, { passive: true })
          document.addEventListener('visibilitychange', onVisibilityChange)
          reducedMotion.addEventListener('change', onMotionChange)
          window.addEventListener('pointermove', onPointerMove, { passive: true })
          window.addEventListener('blur', resetPointer)
          window.addEventListener('mouseout', onWindowMouseOut)
          const unsubscribeLocale = ctx.locale.subscribe(() => {
            if (pointerClientX !== null) updateConstellationHover()
          })
          const unsubscribeSettings = subscribeSettings(applySettings)

          resize()
          sync()

          return () => {
            stop()
            if (staticRaf !== 0) {
              window.cancelAnimationFrame(staticRaf)
              staticRaf = 0
            }
            cancelMilkyWayRefresh()
            themeObserver.disconnect()
            window.removeEventListener('resize', onResize)
            document.removeEventListener('visibilitychange', onVisibilityChange)
            reducedMotion.removeEventListener('change', onMotionChange)
            window.removeEventListener('pointermove', onPointerMove)
            window.removeEventListener('blur', resetPointer)
            window.removeEventListener('mouseout', onWindowMouseOut)
            unsubscribeLocale()
            unsubscribeSettings()
            constellationLabel.remove()
            canvas.remove()
            style.remove()
          }
        }, 'starry-sky: background canvas and styles')
      },
    }
  },
})
