import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

let server
let browser
let url

before(async () => {
  server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  url = 'http://127.0.0.1:' + server.httpServer.address().port
  const installed = [
    process.env.SHECONNECTS_BROWSER,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  ].find(path => path && existsSync(path))
  browser = await chromium.launch({ executablePath: installed, headless: true })
})

after(async () => {
  await browser?.close()
  if (server) await new Promise((resolve, reject) => server.httpServer.close(error => error ? reject(error) : resolve()))
})

const button = (page, name) => page.getByRole('button', { name, exact: true })
const firstModule = page => page.getByRole('region', { name: 'ஸ்மார்ட்போன் & இணைய அடிப்படைகள்' })
const next = async page => {
  await noOverflow(page)
  assert.ok((await status(page).innerText()).trim().length > 0)
  await button(page, 'அடுத்தது').click()
}
const status = page => page.locator('.practice [role=status], form [role=status]')
const visible = async locator => locator.waitFor({ state: 'visible' })

async function noOverflow(page) {
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth, width: document.documentElement.scrollWidth,
  }))
  assert.ok(dimensions.width <= dimensions.viewport, JSON.stringify(dimensions))
  const smallTargets = await page.locator('button:visible, summary:visible, select:visible, label.choice:visible, .draft-fields input:visible').evaluateAll(elements =>
    elements.filter(element => {
      const { width, height } = element.getBoundingClientRect()
      return width < 48 || height < 48
    }).map(element => element.textContent.trim()))
  assert.deepEqual(smallTargets, [])
}

for (const viewportWidth of [320, 360, 390, 430]) {
test('full lesson and assessment journey at ' + viewportWidth + 'px', async () => {
  const context = await browser.newContext({ viewport: { width: viewportWidth, height: 740 }, isMobile: true, hasTouch: true, locale: 'ta-IN' })
  const page = await context.newPage()
  await page.addInitScript(() => localStorage.setItem('sheconnects.guidance.v1', 'off'))
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  try {
    await page.addInitScript(() => {
      if (window.speechSynthesis) window.speechSynthesis.getVoices = () => []
    })
    await page.goto(url)
    await visible(page.getByRole('heading', { name: 'போனில் கற்போம்' }))
    assert.equal(await page.getByText(/விரைவில்/).count(), 0)
    await noOverflow(page)
    await button(firstModule(page), 'தொடங்குங்கள்').tap()
    await visible(page.getByRole('heading', { level: 1, name: 'ஸ்மார்ட்போன் & இணைய அடிப்படைகள்' }))
    await button(page, 'தொடங்குங்கள்').tap()
    await page.getByText(/சாதனத் தமிழ் குரல் கிடைக்கவில்லை/).waitFor()
    assert.equal(await button(page, 'பாட ஒலியைக் கேள்').count(), 0)
    await page.getByText('முழு விளக்கம்', { exact: true }).click()
    await visible(page.getByText(/வணக்கம்! நம்ம போனில்/))
    await page.getByText('முழு விளக்கம்', { exact: true }).click()
    assert.equal(await button(page, 'அடுத்தது').isDisabled(), true)
    await button(page, 'பொருளைப் படம் எடுக்க').tap()
    assert.match(await status(page).innerText(), /விற்கும் பொருள்/)
    await next(page)

    await button(page, '1 Power (பவர் பொத்தான்)').click()
    assert.equal(await button(page, 'அடுத்தது').isDisabled(), true)
    await button(page, '5 Charging port (சார்ஜிங் போர்ட்)').click()
    await next(page)
    await button(page, 'படத்தைத் திற').focus()
    await page.keyboard.press('Enter')
    assert.equal(await status(page).evaluate(element => document.activeElement === element), true)
    await page.getByText('மற்ற தொடு முறைகள்').click()
    await button(page, 'பெரிதாக்கும் மாதிரி').click()
    await noOverflow(page)
    await page.getByRole('region', { name: 'பயிற்சிப் பட்டியல்' }).focus()
    await page.keyboard.press('End')
    await page.waitForFunction(() => !document.querySelector('.lesson-nav button:last-child').disabled)
    await button(page, 'பயிற்சியை மீண்டும் தொடங்கு').click()
    await button(page, 'படத்தைத் திற').tap()
    const list = page.getByRole('region', { name: 'பயிற்சிப் பட்டியல்' })
    await list.scrollIntoViewIfNeeded()
    const { x, y, width, height } = await list.boundingBox()
    const cdp = await context.newCDPSession(page)
    const touch = { x: Math.round(x + width / 2), y: Math.round(y + height - 12) }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [touch] })
    for (const offset of [15, 35, 55, 75]) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...touch, y: touch.y - offset }] })
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await page.waitForFunction(() => document.querySelector('.scroll-demo').scrollTop > 0)
    await button(page, 'பட்டியலில் கீழே செல்').focus()
    await page.keyboard.press('Enter')
    await status(page).filter({ hasText: /கீழே இருந்த பொருள் தெரிகிறது/ }).waitFor({ timeout: 5000 })
    await next(page)

    const toggle = page.getByRole('switch', { name: 'Mobile data (மொபைல் டேட்டா)' })
    assert.equal(await toggle.getAttribute('aria-checked'), 'false')
    await toggle.tap()
    assert.equal(await toggle.getAttribute('aria-checked'), 'true')
    await button(page, 'பயிற்சியை மீண்டும் தொடங்கு').click()
    assert.equal(await toggle.getAttribute('aria-checked'), 'false')
    await next(page)
    await button(page, 'Camera (கேமரா)').tap()
    assert.equal(await button(page, 'அடுத்தது').isDisabled(), true)
    await button(page, 'Chrome (குரோம் உலாவி)').tap()
    await visible(page.getByText('இணையப் பக்கம் திறந்தது'))
    await next(page)

    await page.reload()
    await visible(page.getByRole('heading', { name: 'பேசித் தேடலாம்' }))
    await button(page, 'முகப்பு').click()
    await button(firstModule(page), 'தொடருங்கள்').click()
    await button(page, 'Search by voice (பேசித் தேடு)').tap()
    await visible(page.getByText('நாளைக்கு வானிலை எப்படி இருக்கும்?', { exact: true }))
    await next(page)
    await button(page, 'வானிலை').tap()
    assert.equal(await button(page, 'அடுத்தது').isDisabled(), true)
    await button(page, 'நெய்தல்குப்பம் இன்று கடல் வானிலை').tap()
    await button(page, 'மூலம் பார்').tap()
    assert.equal(await button(page, 'அடுத்தது').isDisabled(), true)
    await button(page, 'தேதி பார்').tap()
    await next(page)
    await button(page, 'தெரியாத செய்தி: Download (பதிவிறக்கு)').tap()
    assert.match(await status(page).innerText(), /தவிருங்கள்/)
    await button(page, 'Play Store (ஆப் கடை): கடலோசை கற்றல் · கடற்கரை மென்பொருள்').tap()
    await button(page, 'Install (நிறுவு)').tap()
    await button(page, 'Open (திற)').tap()
    await next(page)
    await button(page, 'இணைப்பைத் திற').tap()
    await button(page, 'மீண்டும் முயலுங்கள்').tap()
    await button(page, 'திறக்காமல் விடு').tap()
    await button(page, 'அடுத்த சூழல்').tap()
    await button(page, 'தேவையில்லாததை மட்டும் பார்').tap()
    await button(page, 'அடுத்த சூழல்').tap()
    await button(page, 'முதலில் கைகளை உலர்த்து').tap()
    await next(page)
    await button(page, 'தொடங்குங்கள்').tap()
    await visible(page.getByText('கேள்வி 1 / 5'))
    await page.reload()
    await visible(page.getByRole('heading', { name: 'கற்றதைச் சரிபார்ப்போம்' }))
    await button(page, 'தொடங்குங்கள்').tap()
    for (const [question, choice] of [1, 1, 2, 0, 1].entries()) {
      assert.equal(await page.getByRole('radio').count(), 3)
      await page.getByRole('radio').nth(choice).check()
      await button(page, 'பதிலைச் சரிபார்').click()
      await visible(status(page))
      if (question === 0) {
        await button(page, 'மீண்டும் முயலுங்கள்').click()
        await page.getByRole('radio').first().check()
        await button(page, 'பதிலைச் சரிபார்').click()
        assert.match(await status(page).innerText(), /சரி/)
      }
      await noOverflow(page)
      await button(page, question === 4 ? 'முடிவைப் பார்' : 'அடுத்த கேள்வி').click()
    }
    await visible(page.getByText('4 / 5', { exact: true }))
    await page.reload()
    await visible(page.getByText('4 / 5', { exact: true }))
    await button(page, 'மீண்டும் முயலுங்கள்').click()
    await visible(page.getByText('கேள்வி 1 / 5'))
    await button(page, 'மதிப்பீட்டை விட்டு வெளியேறு').click()
    await button(page, 'பாடங்களுக்குத் திரும்பு').click()
    await button(page, 'கற்றல் பதிவை அழி').click()
    await button(page, 'வேண்டாம்').click()
    await visible(page.getByText('9 / 9 பாடங்கள் முடிந்தன'))
    await button(page, 'கற்றல் பதிவை அழி').click()
    await button(page, 'பதிவை அழி').click()
    await visible(page.getByText('0 / 9 பாடங்கள் முடிந்தன'))
    await page.reload()
    await visible(page.getByText('0 / 9 பாடங்கள் முடிந்தன'))
    assert.deepEqual(errors, [])
  } finally {
    await context.close()
  }
})
}

test('mobile widths, 48px controls and keyboard navigation', async () => {
  for (const width of [320, 360, 390, 430]) {
    const page = await browser.newPage({ viewport: { width, height: 800 }, isMobile: true, hasTouch: true })
    await page.addInitScript(() => localStorage.setItem('sheconnects.guidance.v1', 'off'))
    try {
      await page.goto(url)
      const start = button(firstModule(page), 'தொடங்குங்கள்')
      await visible(start)
      await noOverflow(page)
      assert.ok((await start.boundingBox()).height >= 48)
      await page.keyboard.press('Tab')
      for (let tab = 0; tab < 8 && !(await start.evaluate(element => document.activeElement === element)); tab++) await page.keyboard.press('Tab')
      assert.equal(await start.evaluate(element => document.activeElement === element), true)
      await page.keyboard.press('Enter')
      await visible(page.getByRole('heading', { level: 1, name: 'ஸ்மார்ட்போன் & இணைய அடிப்படைகள்' }))
      await noOverflow(page)
      await button(page, 'தொடங்குங்கள்').click()
      await visible(page.getByRole('heading', { name: 'போன் நமக்கு எப்படி உதவும்?' }))
      await noOverflow(page)
      await button(page, 'தகவல் தேட').focus()
      await page.keyboard.press('Enter')
      await visible(page.getByText(/உங்களுக்குத் தேவையான தகவலைக் கண்டுபிடிக்கலாம்/))
      await noOverflow(page)
      await page.goBack()
      await visible(page.getByRole('heading', { level: 1, name: 'ஸ்மார்ட்போன் & இணைய அடிப்படைகள்' }))
    } finally {
      await page.close()
    }
  }
})

test('Tamil voice detection, playback controls and lesson cleanup', async () => {
  const page = await browser.newPage({ viewport: { width: 320, height: 740 }, isMobile: true, hasTouch: true })
  await page.addInitScript(() => localStorage.setItem('sheconnects.guidance.v1', 'off'))
  try {
    await page.addInitScript(() => {
      localStorage.setItem('sheconnects.progress.v1', JSON.stringify({
        last: 0, completed: Array.from({ length: 9 }, (_, i) => i), score: null,
      }))
      const engine = new EventTarget()
      let current = null
      let canceled = null
      let voices = [{ lang: 'en-US', localService: true }, { lang: 'ta-IN', localService: false }]
      const calls = []
      Object.assign(engine, {
        getVoices: () => voices,
        speak(utterance) {
          if (current) throw new Error('Overlapping narration')
          current = utterance
          calls.push({ text: utterance.text, lang: utterance.voice.lang, local: utterance.voice.localService, rate: utterance.rate })
        },
        cancel() {
          canceled = current
          current = null
        },
      })
      Object.defineProperty(window, 'speechSynthesis', { value: engine })
      window.SpeechSynthesisUtterance = class {
        constructor(text) { this.text = text }
      }
      window.audioTest = {
        calls,
        hasActive: () => current !== null,
        addTamilVoices() {
          voices = [...voices, { lang: 'ta-LK', localService: true }, { lang: 'ta-IN', localService: true }]
          engine.dispatchEvent(new Event('voiceschanged'))
        },
        end() {
          const previous = current
          current = null
          previous?.onend()
        },
        error() {
          const previous = current
          current = null
          previous?.onerror({ error: 'synthesis-failed' })
        },
        staleEnd() { canceled?.onend() },
      }
    })
    await page.goto(url + '/#/lesson/L01')
    const audio = page.getByRole('region', { name: 'பாட உரை' })
    const transcript = audio.locator('.narration-text')
    const play = button(page, 'பாட ஒலியைக் கேள்')
    const pause = button(page, 'பாட ஒலியை இடைநிறுத்து')
    const resume = button(page, 'பாட ஒலியைத் தொடர்ந்து கேள்')
    await visible(audio.getByText(/சாதனத் தமிழ் குரல் கிடைக்கவில்லை/))
    assert.equal(await audio.getByRole('button').count(), 0)
    await visible(transcript)
    await page.evaluate(() => window.audioTest.addTamilVoices())
    await visible(play)
    assert.equal(await page.locator('h1 + .audio').count(), 1)
    assert.equal(await audio.getByRole('button').count(), 1)
    assert.equal(await audio.getByRole('combobox').count(), 0)
    for (const width of [320, 360, 390, 430]) {
      await page.setViewportSize({ width, height: 740 })
      await noOverflow(page)
      const textBox = await transcript.boundingBox()
      const buttonBox = await play.boundingBox()
      assert.ok(buttonBox.x >= textBox.x + textBox.width)
      assert.equal(buttonBox.y, textBox.y)
    }

    const speakerIcon = await play.locator('path').getAttribute('d')
    await play.click()
    const pauseIcon = await pause.locator('path').getAttribute('d')
    assert.notEqual(pauseIcon, speakerIcon)
    const first = await page.evaluate(() => window.audioTest.calls[0])
    assert.match(first.text, /^வணக்கம்/)
    assert.deepEqual([first.lang, first.local, first.rate], ['ta-IN', true, 1])
    await page.evaluate(() => window.audioTest.end())
    await pause.click()
    const resumeIcon = await resume.locator('path').getAttribute('d')
    assert.notEqual(resumeIcon, pauseIcon)
    assert.notEqual(resumeIcon, speakerIcon)
    assert.equal(await page.evaluate(() => window.audioTest.hasActive()), false)
    const second = await page.evaluate(() => window.audioTest.calls.at(-1))
    await page.evaluate(() => window.audioTest.staleEnd())
    await resume.click()
    assert.deepEqual(await page.evaluate(() => window.audioTest.calls.at(-1)), second)
    await page.evaluate(() => { for (let i = 0; i < 20; i++) window.audioTest.end() })
    assert.equal(await play.locator('path').getAttribute('d'), speakerIcon)
    await play.click()
    assert.equal(await page.evaluate(() => window.audioTest.calls.at(-1).text), first.text)
    await page.evaluate(() => window.audioTest.error())
    await visible(audio.getByText(/ஒலியை இயக்க முடியவில்லை/))

    for (let lesson = 1; lesson <= 9; lesson++) {
      await visible(transcript)
      const opening = (await page.locator('.lesson-transcript p').textContent()).split(/[.!?]/)[0]
      await play.click()
      assert.ok((await page.evaluate(() => window.audioTest.calls.at(-1).text)).startsWith(opening))
      if (lesson === 8) {
        await page.evaluate(() => { for (let i = 0; i < 20; i++) window.audioTest.end() })
        const spoken = await page.evaluate(() => window.audioTest.calls.map(call => call.text).join(' '))
        assert.match(spoken, /ஆப் கடை திறந்து/)
        assert.doesNotMatch(spoken, /Play Store/)
      }
      await button(page, lesson === 9 ? 'முகப்பு' : 'அடுத்தது').click()
      if (lesson === 9) await visible(page.getByRole('heading', { name: 'போனில் கற்போம்' }))
      else await visible(page.getByText('பாடம் ' + (lesson + 1) + ' / 9'))
      assert.equal(await page.evaluate(() => window.audioTest.hasActive()), false)
    }
    assert.ok(await page.evaluate(() => window.audioTest.calls.every(call => call.local && call.lang === 'ta-IN')))
    await page.evaluate(() => { location.hash = '/module-2/lesson/U01' })
    await visible(page.getByText('பாடம் 1 / 7'))
    await play.click()
    assert.match(await page.evaluate(() => window.audioTest.calls.at(-1).text), /^வணக்கம்/)
    await visible(pause)
    await button(page, 'முகப்பு').click()
    await visible(page.getByRole('heading', { name: 'போனில் கற்போம்' }))
    assert.equal(await page.evaluate(() => window.audioTest.hasActive()), false)
    await page.evaluate(() => {
      for (const id of [3, 4, 5]) localStorage.setItem('sheconnects.module' + id + '.progress.v1', JSON.stringify({
        last: 0, completed: Array.from({ length: 7 }, (_, i) => i), score: null,
      }))
    })
    await page.reload()
    await page.evaluate(() => window.audioTest.addTamilVoices())
    for (const course of newCourses) {
      for (let index = 1; index <= 7; index++) {
        const destination = '/module-' + course.id + '/lesson/' + course.prefix + '0' + index
        await page.evaluate(path => { location.hash = path }, destination)
        await visible(page.getByText('பாடம் ' + index + ' / 7', { exact: true }))
        await visible(play)
        const narration = await page.locator('.lesson-transcript p').textContent()
        await play.click()
        const spoken = await page.evaluate(() => window.audioTest.calls.at(-1))
        assert.equal(spoken.lang, 'ta-IN')
        assert.equal(spoken.local, true)
        assert.ok(narration.startsWith(spoken.text.replace(/[.!?]+$/, '')))
        await pause.click()
        assert.equal(await page.evaluate(() => window.audioTest.hasActive()), false)
        await resume.click()
        await button(page, 'முகப்பு').click()
        await visible(page.getByRole('heading', { name: 'போனில் கற்போம்' }))
        assert.equal(await page.evaluate(() => window.audioTest.hasActive()), false)
      }
    }
  } finally {
    await page.close()
  }
})

const upiTitle = 'UPI & டிஜிட்டல் பணப் பரிவர்த்தனை'

test('visual home, automatic guidance and mobile-first task placement', async () => {
  for (const width of [320,360,390,430]) {
    const page = await browser.newPage({ viewport: { width, height: 740 }, isMobile: true, hasTouch: true })
    try {
      await page.addInitScript(() => {
        const engine = new EventTarget()
        let active = null
        const calls = []
        Object.assign(engine, {
          getVoices: () => [{ lang: 'ta-IN', localService: true }],
          speak(utterance) {
            if (active) throw new Error('Overlapping guidance')
            active = utterance
            calls.push(utterance.text)
            utterance.onstart?.()
          },
          cancel() { active = null },
        })
        Object.defineProperty(window, 'speechSynthesis', { value: engine })
        window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text } }
        window.homeVoice = { calls, active: () => active !== null }
      })
      await page.goto(url)
      const home = page.getByRole('region', { name: 'முகப்பு வழிகாட்டல்' })
      await visible(home.getByRole('button', { name: 'முகப்பு வழிகாட்டல் இடைநிறுத்து' }))
      assert.match(await page.evaluate(() => window.homeVoice.calls[0]), /வணக்கம்/)
      assert.equal(await page.locator('.module-grid .module-icon svg').count(), 5)
      const spokenButton = await home.getByRole('button').boundingBox()
      assert.ok(spokenButton.width >= 150 && spokenButton.height >= 48)
      assert.equal(await page.locator('.module-action').evaluateAll(elements => elements.every(element => element.scrollWidth <= element.clientWidth + 1)), true)
      await noOverflow(page)
      await button(firstModule(page), 'தொடங்குங்கள்').click()
      await visible(page.getByRole('heading', { name: 'ஸ்மார்ட்போன் & இணைய அடிப்படைகள்', level: 1 }))
      await button(page, 'தொடங்குங்கள்').click()
      await visible(page.getByRole('heading', { name: 'போன் நமக்கு எப்படி உதவும்?' }))
      const dimensions = await page.evaluate(() => {
        const first = document.querySelector('.practice .tiles button').getBoundingClientRect()
        const next = document.querySelector('.lesson-nav').getBoundingClientRect()
        return { actionTop: first.top, actionBottom: first.bottom, nextBottom: next.bottom }
      })
      assert.ok(dimensions.actionTop >= 0 && dimensions.actionBottom <= 740, JSON.stringify(dimensions))
      assert.ok(dimensions.nextBottom <= 740, JSON.stringify(dimensions))
      await button(page, 'பொருளைப் படம் எடுக்க').click()
      await visible(page.getByRole('region', { name: 'பயிற்சி விளக்கம்' }).getByRole('button', { name: 'பயிற்சி விளக்கம் இடைநிறுத்து' }))
      assert.match(await page.evaluate(() => window.homeVoice.calls.at(-1)), /படத்தைப் பார்த்தால்/)
      await button(page, 'முகப்பு').click()
      await visible(home)
      await page.getByRole('switch', { name: /கேட்டு கற்க/ }).click()
      assert.equal(await page.evaluate(() => window.homeVoice.active()), false)
      assert.equal(await page.evaluate(() => localStorage.getItem('sheconnects.guidance.v1')), 'off')
      await page.reload()
      await visible(home)
      assert.equal(await page.evaluate(() => window.homeVoice.calls.length), 0)
      await page.getByRole('switch', { name: /கேட்டு கற்க/ }).click()
      await visible(home.getByRole('button', { name: 'முகப்பு வழிகாட்டல் இடைநிறுத்து' }))
    } finally { await page.close() }
  }
})

for (const blockMode of ['denied', 'silent']) {
test('autoplay ' + blockMode + ' has a working tap-to-listen fallback', async () => {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 } })
  try {
    await page.addInitScript(mode => {
      const engine = new EventTarget()
      let allowed = false
      let attempts = 0
      Object.assign(engine, {
        getVoices: () => [{ lang: 'ta-IN', localService: true }],
        speak(utterance) {
          attempts++
          if (!allowed && mode === 'denied') queueMicrotask(() => utterance.onerror({ error: 'not-allowed' }))
          if (allowed) utterance.onstart?.()
        },
        cancel() {},
      })
      Object.defineProperty(window, 'speechSynthesis', { value: engine })
      window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text } }
      window.permissionTest = { allow: () => { allowed = true }, attempts: () => attempts }
    }, blockMode)
    await page.goto(url)
    await visible(page.getByText('ஒலியைக் கேட்க speaker பொத்தானைத் தொடுங்கள்.', { exact: true }))
    const home = page.getByRole('region', { name: 'முகப்பு வழிகாட்டல்' })
    assert.equal(await page.evaluate(() => window.permissionTest.attempts()), 1)
    await page.evaluate(() => window.permissionTest.allow())
    await home.getByRole('button', { name: 'முகப்பு வழிகாட்டல் கேள்' }).click()
    await visible(home.getByRole('button', { name: 'முகப்பு வழிகாட்டல் இடைநிறுத்து' }))
    assert.equal(await page.evaluate(() => window.permissionTest.attempts()), 2)
  } finally { await page.close() }
})
}


test('all 25 questions and feedback have exclusive Tamil narration', async () => {
  const page = await browser.newPage({ viewport: { width: 320, height: 740 }, isMobile: true, hasTouch: true })
  await page.addInitScript(() => localStorage.setItem('sheconnects.guidance.v1', 'off'))
  try {
    await page.addInitScript(() => {
      for (const id of [1,2,3,4,5]) {
        const key = id === 1 ? 'sheconnects.progress.v1' : 'sheconnects.module' + id + '.progress.v1'
        localStorage.setItem(key, JSON.stringify({ last: 0, completed: Array.from({ length: id === 1 ? 9 : 7 }, (_, i) => i), score: null }))
      }
      const engine = new EventTarget()
      let current = null
      const calls = []
      Object.assign(engine, {
        getVoices: () => [{ lang: 'en-US', localService: true }, { lang: 'ta-IN', localService: true }],
        speak(utterance) {
          if (current) throw new Error('Narration overlaps')
          current = utterance
          calls.push(utterance.text)
          if (utterance.voice.lang !== 'ta-IN') throw new Error('Wrong language selected')
        },
        cancel() { current = null },
      })
      Object.defineProperty(window, 'speechSynthesis', { value: engine })
      window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text } }
      window.quizAudio = {
        calls,
        active: () => current !== null,
        finish() {
          for (let i = 0; i < 40 && current; i++) {
            const old = current
            current = null
            old.onend()
          }
        },
      }
    })
    await page.goto(url)
    for (const id of [1,2,3,4,5]) {
      await page.evaluate(module => { location.hash = module === 1 ? '/assessment' : '/module-' + module + '/assessment' }, id)
      await visible(page.getByRole('heading', { name: 'கற்றதைச் சரிபார்ப்போம்' }))
      await button(page, 'தொடங்குங்கள்').click()
      for (let question = 0; question < 5; question++) {
        const narration = page.getByRole('region', { name: 'கேள்வியும் தேர்வுகளும்' })
        const explanation = page.getByRole('region', { name: 'பதிலின் விளக்கம்' })
        await visible(page.getByText('கேள்வி ' + (question + 1) + ' / 5', { exact: true }))
        assert.equal(await explanation.count(), 0)
        const before = await page.evaluate(() => window.quizAudio.calls.length)
        await narration.getByRole('button').click()
        await page.evaluate(() => window.quizAudio.finish())
        const spoken = await page.evaluate(start => window.quizAudio.calls.slice(start).join(' '), before)
        assert.match(spoken, /முதல் தேர்வு/)
        assert.match(spoken, /இரண்டாவது தேர்வு/)
        assert.match(spoken, /மூன்றாவது தேர்வு/)
        assert.doesNotMatch(spoken, /சரியான பதில்/)
        const secondChoice = page.getByRole('region', { name: 'தேர்வு 2', exact: true })
        await secondChoice.getByRole('button').click()
        assert.equal(await page.getByRole('radio').nth(1).isChecked(), false)
        assert.match(await page.evaluate(() => window.quizAudio.calls.at(-1)), /இரண்டாவது தேர்வு/)
        await narration.getByRole('button').click()
        await page.getByRole('radio').first().check()
        await button(page, 'பதிலைச் சரிபார்').click()
        await visible(explanation)
        assert.equal(await page.evaluate(() => window.quizAudio.active()), false)
        await explanation.getByRole('button').click()
        assert.equal(await page.evaluate(() => window.quizAudio.active()), true)
        await narration.getByRole('button').click()
        assert.equal(await explanation.getByRole('button').getAttribute('aria-label'), 'பதிலின் விளக்கம் கேள்')
        await noOverflow(page)
        await button(page, question === 4 ? 'முடிவைப் பார்' : 'அடுத்த கேள்வி').click()
        assert.equal(await page.evaluate(() => window.quizAudio.active()), false)
      }
      await visible(page.getByRole('heading', { name: 'பகுதி ' + id + ' முடிந்தது!' }))
    }
  } finally { await page.close() }
})

test('product images, editable draft, quantity totals and natural copy', async () => {
  const page = await browser.newPage({ viewport: { width: 320, height: 740 }, isMobile: true, hasTouch: true })
  await page.addInitScript(() => localStorage.setItem('sheconnects.guidance.v1', 'off'))
  try {
    await page.addInitScript(() => {
      localStorage.setItem('sheconnects.module3.progress.v1', JSON.stringify({ last: 0, completed: [0,1,2,3,4,5,6], score: null }))
    })
    await page.goto(url + '/#/module-3/lesson/B04')
    for (const field of ['Photo (படம்)', 'Name (பெயர்)', 'Price (விலை)', 'Description (விவரம்)']) await button(page, field + ' சேர்').click()
    await page.getByLabel('Quantity (அளவு)').selectOption('2')
    await visible(page.getByText('அளவு: 2 கிலோ · மொத்தம்: ₹700'))
    await page.getByText('விவரத்தை மாற்றிப் பார்', { exact: true }).click()
    await page.getByLabel('Name (பெயர்)', { exact: true }).fill('சுத்தமான கருவாடு')
    assert.equal(await page.getByLabel('Name (பெயர்)', { exact: true }).inputValue(), 'சுத்தமான கருவாடு')
    await page.getByLabel('Price (விலை)', { exact: true }).fill('0')
    assert.equal(await button(page, 'Save (சேமி)').isDisabled(), true)
    await page.getByLabel('Price (விலை)', { exact: true }).fill('400')
    await visible(page.getByText('அளவு: 2 கிலோ · மொத்தம்: ₹800'))
    await button(page, 'மீன் ஊறுகாய் படம்').click()
    await visible(page.getByText('அளவு: 2 பாட்டில் · மொத்தம்: ₹360'))
    const image = page.getByRole('img', { name: 'சுத்தமான கண்ணாடிப் பாட்டில்களில் மீன் ஊறுகாய்' })
    await visible(image)
    await image.evaluate(element => element.decode())
    assert.ok(await image.evaluate(element => element.naturalWidth > 0))
    await noOverflow(page)
    await button(page, 'Save (சேமி)').click()
    assert.match(await status(page).innerText(), /சேமிக்கப்பட்டது/)
    for (const file of ['dried-fish.webp','fish-pickle.webp','coastal-seller.webp']) {
      const response = await page.request.get(url + '/images/' + file)
      assert.equal(response.status(), 200)
      assert.match(response.headers()['content-type'], /image\/webp/)
      assert.ok((await response.body()).length < 100000)
    }
    assert.doesNotMatch(await page.locator('main').innerText(), /மாதிரிக்|மாதிரிப்|மாதிரித்|மாதிரிச்/)
  } finally { await page.close() }
})


const newCourses = [
  { id: 3, prefix: 'B', title: 'WhatsApp Business', answers: [1, 2, 0, 2, 1] },
  { id: 4, prefix: 'S', title: 'டிஜிட்டல் பாதுகாப்பு', answers: [0, 1, 2, 1, 2] },
  { id: 5, prefix: 'P', title: 'YouTube & Facebook விளம்பரம்', answers: [0, 1, 2, 0, 1] },
]

async function finishScenario(page, choices) {
  for (const [i, choice] of choices.entries()) {
    await button(page, choice).click()
    await noOverflow(page)
    if (i < choices.length - 1) await button(page, 'அடுத்த படி').click()
  }
}

async function buildDraft(page, fields) {
  assert.equal(await button(page, 'Save (சேமி)').isDisabled(), true)
  for (const field of fields) await button(page, field + ' சேர்').click()
  await button(page, 'Save (சேமி)').click()
}

async function businessJourney(page) {
  const tap = name => button(page, name).tap()
  const advance = () => next(page)
  await tap('Calls (அழைப்புகள்)')
  assert.equal(await button(page, 'அடுத்தது').isDisabled(), true)
  await tap('Catalogue (பொருள் பட்டியல்)')
  await advance()
  await tap('நெய்தல் வியாபாரம் · வேறொரு பதிப்பகம்')
  assert.match(await status(page).innerText(), /வெளியிட்டவர்/)
  await tap('நெய்தல் வியாபாரம் · கடற்கரை மென்பொருள்')
  await tap('Install (நிறுவு)')
  await tap('Open (திற)')
  await advance()
  await buildDraft(page, ['Business name (வியாபாரப் பெயர்)', 'Description (விவரம்)', 'Hours (வேலை நேரம்)'])
  await visible(page.getByText('நெய்தல் மீன் பொருட்கள்'))
  await advance()
  await buildDraft(page, ['Photo (படம்)', 'Name (பெயர்)', 'Price (விலை)', 'Description (விவரம்)'])
  await advance()
  await tap('Chat (உரையாடல்): குமார்')
  assert.equal(await button(page, 'அடுத்தது').isDisabled(), true)
  await tap('Chat (உரையாடல்): செல்வி')
  await tap('Catalogue (பொருள் பட்டியல்)')
  await tap('கருவாடு · ₹350 / கிலோ')
  await noOverflow(page)
  await tap('Send (அனுப்பு)')
  await advance()
  await tap('Save (சேமி)')
  await tap('/price')
  await tap('Insert reply (பதிலைச் சேர்)')
  assert.equal(await button(page, 'அடுத்தது').isDisabled(), true)
  await tap('Send (அனுப்பு)')
  await advance()
  await finishScenario(page, ['New Order (புதிய ஆர்டர்)', 'Paid (பணம் கிடைத்தது)', 'Delivered (வழங்கப்பட்டது)'])
  await advance()
}

async function safetyJourney(page) {
  const tap = name => button(page, name).tap()
  await tap('அழைப்பாளர் சொல்வதை ஏற்றுக்கொள்')
  assert.equal(await button(page, 'அடுத்தது').isDisabled(), true)
  await tap('End call (அழைப்பை முடி)')
  await tap('அழைப்பாளர் சொன்ன எண்ணை நம்பு')
  await tap('வங்கியின் உறுதியான தொடர்பு வழியைப் பார்')
  await next(page)
  await tap('Open (திற)')
  await tap('Forward (மற்றவருக்கு அனுப்பு)')
  assert.equal(await button(page, 'அடுத்தது').isDisabled(), true)
  await tap('Ignore (தவிர்)')
  await tap('Report (புகாரளி) · பயிற்சி')
  await next(page)
  await tap('Approve (ஒப்புதல் அளி)')
  await tap('Decline (நிராகரி)')
  await tap('Transaction History (பரிவர்த்தனை வரலாறு)')
  await next(page)
  await finishScenario(page, ['பொருள் விளம்பரத்தில் பகிரலாம்', 'ரகசியமாக வை', 'தனிப்பட்ட தகவலாகப் பாதுகாத்திடு'])
  await next(page)
  await tap('Brightness (திரை வெளிச்சம்)')
  await tap('Screen Lock (திரைப் பூட்டு)')
  await tap('எளிதில் அறியக்கூடிய பிறந்த ஆண்டு')
  await tap('எளிதில் ஊகிக்க முடியாத பூட்டு')
  await tap('Lock (பூட்டு) ')
  await next(page)
  await tap('Forward (மற்றவருக்கு அனுப்பு)')
  assert.equal(await button(page, 'Verify (சரிபார்)').isDisabled(), true)
  await tap('Source (மூலம்) பார்')
  await tap('Date (தேதி) பார்')
  await tap('Verify (சரிபார்)')
  await tap('செய்தியில் தெரியாத APK இணைப்பு')
  await tap('Play Store (ஆப் கடை): கடல் தகவல் · கடற்கரை மென்பொருள்')
  await next(page)
  await tap('வங்கிக்கு உடனே தகவல் சொல் ')
  await tap('1930 · நிதி இணைய மோசடி உதவி')
  assert.equal(await button(page, 'Report (புகாரளி) ப் பட்டியலை முடி').isDisabled(), true)
  await tap('சான்றுகளைப் பாதுகாத்திடு')
  await noOverflow(page)
  await tap('Report (புகாரளி) ப் பட்டியலை முடி')
  await next(page)
}

async function promotionJourney(page) {
  const tap = name => button(page, name).tap()
  await tap('எல்லா நோயும் குணமாகும்')
  assert.equal(await button(page, 'அடுத்தது').isDisabled(), true)
  await tap('கருவாடு எப்படிப் பொதியாகிறது என்று காட்டலாம்')
  await next(page)
  await buildDraft(page, ['Photo (படம்)', 'Name (பெயர்)', 'Price (விலை)', 'Location (வியாபார இடம்)', 'Contact (தொடர்பு வழி)'])
  await next(page)
  assert.equal(await button(page, 'Save (சேமி)').isDisabled(), true)
  await tap('Light (வெளிச்சம்) மாற்று')
  await tap('Background (பின்னணி) மாற்று')
  await tap('Focus (கவனம் வை)')
  await noOverflow(page)
  await tap('Save (சேமி)')
  await next(page)
  await tap('Trim start (தொடக்கத்தை வெட்டு)')
  await tap('Trim end (முடிவை வெட்டு)')
  await tap('Preview (காட்சி வரிசையைப் பார்)')
  await tap('Save (சேமி)')
  await next(page)
  await tap('Select video (வீடியோ தேர்ந்தெடு) ')
  await tap('Title (தலைப்பு): இதைப் பாருங்கள்!!!')
  await tap('Title (தலைப்பு): கருவாடு பொதி செய்வது')
  await tap('Public (அனைவரும்)')
  assert.equal(await button(page, 'Review (சரிபார்)').isDisabled(), true)
  await tap('Private (தனிப்பட்டது)')
  await tap('Review (சரிபார்)')
  await noOverflow(page)
  await tap('Save Draft (வரைவைச் சேமி)')
  await next(page)
  await tap('மீண்டும் மீண்டும் கேட்காதீர்கள்')
  await tap('வணக்கம். கருவாடு ₹350 / கிலோ. நாளை கடற்கரைச் சந்தையில் வழங்கலாம். எவ்வளவு வேண்டும்? நன்றி.')
  await tap('Send (அனுப்பு)')
  await next(page)
  await finishScenario(page, ['தெளிவான பொருள் படம்', 'பொருள் பெயர், அளவுடன் விலை, வியாபார இடம், தொடர்பு வழி', 'கருவாடு பொதி செய்வது', 'மரியாதையான விலை மற்றும் வழங்கும் விவரம்'])
  assert.equal(await button(page, 'அடுத்தது').isDisabled(), true)
  await tap('Save plan (திட்டத்தைச் சேமி)')
  await next(page)
}

for (const course of newCourses) {
  for (const width of [320, 360, 390, 430]) {
    test('module ' + course.id + ' complete journey at ' + width + 'px', async () => {
      const page = await browser.newPage({ viewport: { width, height: 740 }, isMobile: true, hasTouch: true })
      await page.addInitScript(() => localStorage.setItem('sheconnects.guidance.v1', 'off'))
      const errors = []
      const external = []
      page.on('pageerror', error => errors.push(error.message))
      page.on('request', request => { if (!request.url().startsWith(url + '/')) external.push(request.url()) })
      try {
        await page.addInitScript(() => {
          if (window.speechSynthesis) window.speechSynthesis.getVoices = () => []
          if (!localStorage.getItem('sheconnects.progress.v1')) localStorage.setItem('sheconnects.progress.v1', JSON.stringify({ last: 1, completed: [0], score: null }))
          if (!localStorage.getItem('sheconnects.module2.progress.v1')) localStorage.setItem('sheconnects.module2.progress.v1', JSON.stringify({ last: 2, completed: [0, 1], score: null }))
        })
        await page.goto(url)
        const homeCard = page.getByRole('region', { name: course.title })
        const m1Before = await page.evaluate(() => localStorage.getItem('sheconnects.progress.v1'))
        const m2Before = await page.evaluate(() => localStorage.getItem('sheconnects.module2.progress.v1'))
        await button(homeCard, 'தொடங்குங்கள்').click()
        await visible(page.getByRole('heading', { name: course.title, level: 1 }))
        await noOverflow(page)
        await button(page, 'தொடங்குங்கள்').click()
        await visible(page.getByText('பாடம் 1 / 7', { exact: true }))
        await visible(page.getByText('பயிற்சி மட்டும் '))
        await page.reload()
        await visible(page.getByText('பாடம் 1 / 7', { exact: true }))
        await page.goBack()
        await visible(page.getByRole('heading', { name: course.title, level: 1 }))
        await button(page, 'தொடருங்கள்').click()
        await visible(page.getByText('பாடம் 1 / 7', { exact: true }))
        assert.equal(await page.locator('input, a[href], video').count(), 0)
        await ({ 3: businessJourney, 4: safetyJourney, 5: promotionJourney })[course.id](page)
        await visible(page.getByRole('heading', { name: 'கற்றதைச் சரிபார்ப்போம்' }))
        await button(page, 'தொடங்குங்கள்').click()
        for (let i = 0; i < 5; i++) {
          assert.equal(await page.getByRole('radio').count(), 3)
          const firstAnswer = i === 0 ? (course.answers[i] + 1) % 3 : course.answers[i]
          await page.getByRole('radio').nth(firstAnswer).check()
          await button(page, 'பதிலைச் சரிபார்').click()
          assert.match(await status(page).innerText(), /[\u0b80-\u0bff]/)
          if (i === 0) {
            await button(page, 'மீண்டும் முயலுங்கள்').click()
            await page.getByRole('radio').nth(course.answers[i]).check()
            await button(page, 'பதிலைச் சரிபார்').click()
          }
          await noOverflow(page)
          await button(page, i === 4 ? 'முடிவைப் பார்' : 'அடுத்த கேள்வி').click()
        }
        await visible(page.getByRole('heading', { name: 'பகுதி ' + course.id + ' முடிந்தது!' }))
        await visible(page.getByText('4 / 5', { exact: true }))
        await visible(page.getByText(/முதல் பதில்களின் மதிப்பெண்.*80%/))
        await page.reload()
        await visible(page.getByText('4 / 5', { exact: true }))
        await button(page, 'முகப்பு').click()
        await visible(homeCard.getByText(/7 \/ 7.*100%/))
        await button(homeCard, 'தொடருங்கள்').click()
        await visible(page.getByText('4 / 5', { exact: true }))
        await button(page, 'மீண்டும் முயலுங்கள்').click()
        await visible(page.getByText('கேள்வி 1 / 5'))
        await button(page, 'மதிப்பீட்டை விட்டு வெளியேறு').click()
        await button(page, 'பாடங்களுக்குத் திரும்பு').click()
        await button(page, 'கற்றல் பதிவை அழி').click()
        await button(page, 'வேண்டாம்').click()
        await visible(page.getByText(/7 \/ 7.*100%/))
        await button(page, 'கற்றல் பதிவை அழி').click()
        await button(page, 'பதிவை அழி').click()
        await visible(homeCard.getByText(/0 \/ 7.*0%/))
        const remaining = await page.evaluate(() => [
          localStorage.getItem('sheconnects.progress.v1'),
          localStorage.getItem('sheconnects.module2.progress.v1'),
        ])
        assert.deepEqual(remaining, [m1Before, m2Before])
        assert.deepEqual(errors, [])
        assert.deepEqual(external, [])
      } finally {
        await page.close()
      }
    })
  }
}


for (const width of [320, 360, 390, 430]) {
  test('UPI activities, assessment and progress isolation at ' + width + 'px', async () => {
    const page = await browser.newPage({ viewport: { width, height: 740 }, isMobile: true, hasTouch: true, locale: 'ta-IN' })
    await page.addInitScript(() => localStorage.setItem('sheconnects.guidance.v1', 'off'))
    const external = []
    const errors = []
    page.on('request', request => { if (!request.url().startsWith(url + '/')) external.push(request.url()) })
    page.on('pageerror', error => errors.push(error.message))
    try {
      await page.addInitScript(() => {
        if (window.speechSynthesis) window.speechSynthesis.getVoices = () => []
        const key = 'sheconnects.progress.v1'
        if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ last: 1, completed: [0], score: null }))
      })
      const homeCard = page.getByRole('region', { name: upiTitle })
      const tap = name => button(page, name).tap()
      const step = async number => {
        await visible(page.getByText('பாடம் ' + number + ' / 7', { exact: true }))
        await visible(page.getByText('பயிற்சி மட்டும் · உண்மைப் பணம் செலுத்தப்படாது'))
        assert.equal(await page.locator('input, a[href], video').count(), 0)
        await noOverflow(page)
      }
      const advance = async number => {
        await next(page)
        await step(number)
      }
      const scan = 'Scan QR (QR குறியைப் படி)'
      const back = 'Back (திரும்பு)'
      const review = 'Review (சரிபார்)'
      const confirm = 'Confirm Practice Payment (பயிற்சிப் பணத்தை உறுதிசெய்)'
      const shop = 'அலை வலைக் கடை'
      const other = 'நெய்தல் மீன் கடை'

      await page.goto(url)
      await visible(homeCard.getByText(/0 \/ 7.*0%/))
      await button(homeCard, 'தொடங்குங்கள்').tap()
      await visible(page.getByRole('heading', { name: upiTitle, level: 1 }))
      await noOverflow(page)
      await tap('தொடங்குங்கள்')
      await step(1)
      await visible(page.getByText(/சாதனத் தமிழ் குரல் கிடைக்கவில்லை/))
      await page.goBack()
      await visible(page.getByRole('heading', { name: upiTitle, level: 1 }))
      await tap('தொடருங்கள்')
      await step(1)
      await tap('Receive (பெறு)')
      assert.match(await status(page).innerText(), /பணத்தைக் கொடுப்பவர்/)
      assert.equal(await button(page, 'அடுத்தது').isDisabled(), true)
      await tap('Send (அனுப்பு)')
      await tap('அடுத்த சூழல்')
      await tap('Receive (பெறு)')
      await advance(2)

      await page.reload()
      await step(2)
      await tap('முகப்பு')
      await visible(homeCard.getByText(/1 \/ 7.*14%/))
      await button(homeCard, 'தொடருங்கள்').tap()
      await tap('தெரியாத செய்தி: Download (பதிவிறக்கு)')
      assert.match(await status(page).innerText(), /இணைப்பைத் தவிருங்கள்/)
      await tap('Install (நிறுவு)')
      await tap('Open (திற)')
      await advance(3)

      await tap(scan)
      await tap('சாதாரண படம்')
      await tap('பயிற்சி QR படம்')
      await tap('Continue (தொடர்)')
      assert.match(await status(page).innerText(), /பெயர் பொருந்தவில்லை/)
      assert.equal(await button(page, 'அடுத்தது').isDisabled(), true)
      await tap('Cancel (ரத்து செய்)')
      await tap('பயிற்சி QR படம்')
      await tap('Continue (தொடர்)')
      await advance(4)

      await tap('Pay Contacts (தொடர்பில் உள்ளவருக்குச் செலுத்து)')
      await tap(other)
      await tap('₹120')
      await tap(review)
      assert.match(await status(page).innerText(), /பெயர் பொருந்தவில்லை/)
      assert.equal(await button(page, confirm).count(), 0)
      await tap(back)
      await tap(back)
      await tap(scan)
      await tap(shop)
      await tap('₹210')
      await tap(review)
      assert.match(await status(page).innerText(), /தொகை பொருந்தவில்லை/)
      assert.equal(await button(page, confirm).count(), 0)
      await noOverflow(page)
      await tap(back)
      await tap('₹120')
      await tap(review)
      await tap(confirm)
      await visible(page.getByText('Success (வெற்றி) · அலை வலைக் கடை · ₹120'))
      await advance(5)

      await tap('Approve (ஒப்புதல் அளி)')
      assert.match(await status(page).innerText(), /பணம் உங்களிடமிருந்து போகலாம்/)
      assert.equal(await button(page, 'அடுத்தது').isDisabled(), true)
      await tap('Decline (நிராகரி)')
      await advance(6)

      await tap('Check Balance (இருப்புத் தொகையைப் பார்)')
      assert.match(await status(page).innerText(), /சான்றல்ல/)
      await tap('Transaction History (பரிவர்த்தனைப் பதிவு)')
      await tap(other + ' · ₹150 · 07/08')
      await tap(shop + ' · ₹120 · 05/08')
      await visible(page.getByText('Success (வெற்றி)', { exact: true }))
      await tap('பொருந்தும் ரசீதை ஏற்றுக்கொள்')
      await tap('அடுத்த பதிவு')
      await tap('கடற்கரை பனிக்கடை · ₹80 · 06/08')
      await visible(page.getByText('Pending (நிலுவையில்)', { exact: true }))
      await tap('பணம் சென்றுவிட்டது என்று முடிவு செய்')
      assert.match(await status(page).innerText(), /மீண்டும் அனுப்ப வேண்டாம்/)
      await tap('பதிவின் நிலையை மீண்டும் பார்')
      await tap('அடுத்த பதிவு')
      await tap(other + ' · ₹150 · 07/08')
      await visible(page.getByText('Failed (தோல்வி)', { exact: true }))
      await tap('பணம் கழிந்ததா என்று சரிபார்')
      await advance(7)

      await tap('செய்தி: நலத்தொகை பெற கட்டணம் செலுத்துங்கள்')
      assert.equal(await button(page, 'அடுத்தது').isDisabled(), true)
      await tap('வங்கிப் பதிவு: Credit (வரவு)')
      await next(page)
      await tap('தொடங்குங்கள்')
      await visible(page.getByText('கேள்வி 1 / 5'))
      await page.reload()
      await visible(page.getByRole('heading', { name: 'கற்றதைச் சரிபார்ப்போம்' }))
      await tap('தொடங்குங்கள்')
      for (const [index, choice] of [0, 0, 2, 0, 1].entries()) {
        assert.equal(await page.getByRole('radio').count(), 3)
        await page.getByRole('radio').nth(choice).check()
        await tap('பதிலைச் சரிபார்')
        assert.ok((await status(page).innerText()).trim().length > 0)
        if (index === 0) {
          await tap('மீண்டும் முயலுங்கள்')
          await page.getByRole('radio').nth(1).check()
          await tap('பதிலைச் சரிபார்')
        }
        await noOverflow(page)
        await tap(index === 4 ? 'முடிவைப் பார்' : 'அடுத்த கேள்வி')
      }
      await visible(page.getByRole('heading', { name: 'பகுதி 2 முடிந்தது!' }))
      await visible(page.getByText('4 / 5', { exact: true }))
      await visible(page.getByText(/முதல் பதில்களின் மதிப்பெண்.*80%/))
      await page.reload()
      await visible(page.getByText('4 / 5', { exact: true }))
      await tap('மீண்டும் முயலுங்கள்')
      await visible(page.getByText('கேள்வி 1 / 5'))
      await tap('மதிப்பீட்டை விட்டு வெளியேறு')
      await tap('பாடங்களுக்குத் திரும்பு')
      await tap('கற்றல் பதிவை அழி')
      await tap('வேண்டாம்')
      await visible(page.getByText(/7 \/ 7.*100%/))
      await tap('கற்றல் பதிவை அழி')
      await tap('பதிவை அழி')
      await visible(homeCard.getByText(/0 \/ 7.*0%/))
      await visible(page.getByText('1 / 9 பாடங்கள் முடிந்தன'))
      const saved = await page.evaluate(() => [localStorage.getItem('sheconnects.progress.v1'), localStorage.getItem('sheconnects.module2.progress.v1')])
      assert.deepEqual(JSON.parse(saved[0]), { last: 1, completed: [0], score: null })
      assert.equal(saved[1], null)
      assert.deepEqual(external, [])
      assert.deepEqual(errors, [])
    } finally {
      await page.close()
    }
  })
}
