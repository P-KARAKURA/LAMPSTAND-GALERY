import { useEffect, useMemo, useState } from 'react'
import './App.css'

const categories = ['All works', 'Photography', 'Painting', 'Sculpture', 'Gallery stories']
const categoryById = new Map()

;[25, 26].forEach((id) => categoryById.set(id, 'Photography'))
;[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 19, 20, 29, 34, 35, 36, 37, 39, 40]
  .forEach((id) => categoryById.set(id, 'Painting'))
;Array.from({ length: 26 }, (_, index) => index + 41)
  .forEach((id) => categoryById.set(id, 'Sculpture'))

const artworks = Object.entries(
  import.meta.glob('../painting/*.{jpg,jpeg}', {
    eager: true,
    query: '?url',
    import: 'default',
  }),
)
  .sort(([first], [second]) => first.localeCompare(second))
  .map(([, image], index) => ({
    id: index + 1,
    title: index === 0 ? 'Mugisha — The Place Where I Feel Alive' : `Untitled No. ${String(index + 1).padStart(2, '0')}`,
    image,
    category: categoryById.get(index + 1) ?? 'Gallery stories',
    alt: index === 0 ? 'Painting of Mugisha in the Bigogwe landscape' : `Artwork ${index + 1} from the Lampstand Gallery collection`,
  }))

function App() {
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('All works')
  const [activeArtwork, setActiveArtwork] = useState(null)
  const [heroStoryOpen, setHeroStoryOpen] = useState(false)
  const [visibleLimit, setVisibleLimit] = useState(6)
  const [activePanel, setActivePanel] = useState(null)

  function selectCategory(category) {
    setActiveCategory(category)
    setVisibleLimit(6)
  }

  function updateSearch(value) {
    setQuery(value)
    setVisibleLimit(6)
  }

  const visibleArtworks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return artworks.filter((artwork) => {
      const matchesQuery = artwork.title.toLowerCase().includes(normalizedQuery)
      const matchesCategory = activeCategory === 'All works' || artwork.category === activeCategory
      return matchesQuery && matchesCategory
    })
  }, [activeCategory, query])

  useEffect(() => {
    if (!activeArtwork && !heroStoryOpen && !activePanel) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setActiveArtwork(null)
        setHeroStoryOpen(false)
        setActivePanel(null)
      }
      if (activeArtwork && event.key === 'ArrowRight') {
        setActiveArtwork((current) => artworks[current.id % artworks.length])
      }
      if (activeArtwork && event.key === 'ArrowLeft') {
        setActiveArtwork((current) => artworks[(current.id - 2 + artworks.length) % artworks.length])
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeArtwork, heroStoryOpen, activePanel])

  function openPanel(panel) {
    setActivePanel(panel)
  }

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Lampstand Gallery home">
          <span className="wordmark-icon" aria-hidden="true">L</span>
          <span>Lampstand<span className="wordmark-light">Gallery</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#top">Home</a>
          <a href="#collection">Gallery</a>
          <button type="button" onClick={() => openPanel('artists')}>Artists</button>
          <button type="button" onClick={() => openPanel('about')}>About</button>
          <button type="button" onClick={() => openPanel('support')}>Support</button>
        </nav>
      </header>

      <main id="top">
        <section className="intro" aria-labelledby="page-title">
          <div className="intro-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> Lampstand Gallery</p>
            <h1 id="page-title">A place to feel.<br /><em>A space to connect.</em></h1>
            <p className="intro-description">Art has the power to take us beyond what we see. It allows us to feel what others experience, discover different perspectives and recognize the humanity we share.</p>
            <button className="hero-story-link" type="button" onClick={() => setHeroStoryOpen(true)}>Read a story from Bigogwe <span aria-hidden="true">↓</span></button>
          </div>
          {artworks[0] && (
            <button
              className="feature-artwork"
              type="button"
              onClick={() => setHeroStoryOpen(true)}
              aria-label="Open the Mugisha story from Bigogwe"
            >
              <img src={artworks[0].image} alt="A boy standing in a painted green mountain landscape" />
              <span className="feature-caption"><span>Story from Bigogwe</span><strong>A moment of belonging</strong></span>
              <span className="feature-number" aria-hidden="true">01</span>
            </button>
          )}
          <span className="intro-index" aria-hidden="true">01 — {String(artworks.length).padStart(2, '0')}</span>
        </section>

        <section className="collection-section" id="collection" aria-labelledby="collection-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><span className="eyebrow-line" /> The gallery</p>
              <h2 id="collection-title">Collected works<span className="work-count">({artworks.length})</span></h2>
            </div>
            <p className="section-note">Each piece has its own character.<br />Take your time looking around.</p>
          </div>

          <div className="collection-toolbar">
            <div className="filter-tabs" role="group" aria-label="Filter works by category">
              {categories.map((category) => (
                <button
                  className={activeCategory === category ? 'filter-tab is-active' : 'filter-tab'}
                  type="button"
                  key={category}
                  aria-pressed={activeCategory === category}
                  onClick={() => selectCategory(category)}
                >
                  {category}
                  {category !== 'All works' && <span className="category-count">{artworks.filter((artwork) => artwork.category === category).length}</span>}
                </button>
              ))}
            </div>
            <label className="search-box">
              <span className="search-icon" aria-hidden="true">⌕</span>
              <span className="sr-only">Search works</span>
              <input value={query} onChange={(event) => updateSearch(event.target.value)} placeholder="Find a work..." />
              {query && <button type="button" onClick={() => updateSearch('')} aria-label="Clear search">×</button>}
            </label>
          </div>

          {visibleArtworks.length > 0 ? (
            <div className="artwork-grid">
              {visibleArtworks.slice(0, visibleLimit).map((artwork) => (
                <button className="artwork-card" type="button" key={artwork.id} onClick={() => setActiveArtwork(artwork)}>
                  <span className="artwork-image"><img src={artwork.image} alt={artwork.alt} loading="lazy" /><span className="view-artwork" aria-hidden="true">View <span>↗</span></span></span>
                  <span className="artwork-meta"><span>{artwork.title}<small>{artwork.category}</small></span><span>{String(artwork.id).padStart(2, '0')}</span></span>
                </button>
              ))}
            </div>
          ) : (
            <p className="empty-state">No works match that search. Try another title.</p>
          )}
          {visibleArtworks.length > 6 && (
            <div className="gallery-more">
              {visibleLimit < visibleArtworks.length ? (
                <button type="button" onClick={() => setVisibleLimit((limit) => limit + 6)}>See more works <span aria-hidden="true">↓</span></button>
              ) : (
                <button type="button" onClick={() => setVisibleLimit(6)}>Show fewer works <span aria-hidden="true">↑</span></button>
              )}
              <span>{Math.min(visibleLimit, visibleArtworks.length)} of {visibleArtworks.length} works</span>
            </div>
          )}
        </section>
      </main>

      <footer className="site-footer"><a className="wordmark" href="#top"><span className="wordmark-icon" aria-hidden="true">L</span><span>Lampstand<span className="wordmark-light">Gallery</span></span></a><span>A place to feel. A space to connect.</span><a href="#top">Back to top ↑</a></footer>

      {activePanel && (
        <div className="info-overlay" role="presentation" onClick={() => setActivePanel(null)}>
          <section className="info-panel" role="dialog" aria-modal="true" aria-labelledby="info-panel-title" onClick={(event) => event.stopPropagation()}>
            <button className="info-panel-close" type="button" onClick={() => setActivePanel(null)} aria-label="Close information panel">×</button>

            {activePanel === 'about' && (
              <div className="info-panel-content">
                <p className="eyebrow"><span className="eyebrow-line" /> Who we are</p>
                <h2 id="info-panel-title">LAMP-STAND <em>GALLERY</em></h2>
                <p className="info-lead">Art has the power to take us beyond what we see. It allows us to feel what others experience and recognize the humanity we share.</p>
                <p>LAMP-STAND GALLERY is a creative space bringing together photography, painting, sculpture and artistic storytelling.</p>
                <p>We believe art can inspire peace, celebrate cultural diversity, protect nature and give overlooked stories a voice.</p>
                <h3>Our Purpose</h3>
                <div className="info-purpose-grid">
                  <article><strong>01</strong><h4>Peace and Human Connection</h4><p>Using art to encourage understanding, respect and peaceful coexistence.</p></article>
                  <article><strong>02</strong><h4>Nature Conservation</h4><p>Celebrating nature and encouraging awareness and responsibility.</p></article>
                  <article><strong>03</strong><h4>Supporting Artists</h4><p>Creating visibility and opportunities for African and overlooked creative voices.</p></article>
                </div>
              </div>
            )}

            {activePanel === 'artists' && (
              <div className="info-panel-content">
                <p className="eyebrow"><span className="eyebrow-line" /> For artists</p>
                <h2 id="info-panel-title">Your Story Deserves <em>to Be Seen</em></h2>
                <p className="info-lead">Are you a painter, photographer, sculptor or visual storyteller? We would love to discover your work.</p>
                <p>LAMP-STAND GALLERY welcomes creative voices from across Africa and beyond.</p>
                <a className="participate-link" href="mailto:karakurapatrick@gmail.com?subject=Artist%20submission%20-%20LAMP-STAND%20GALLERY&body=Hello%20LAMP-STAND%20GALLERY%2C%0A%0AI%27d%20like%20to%20share%20my%20work.%20My%20portfolio%20link%20is%3A%0A%0AMy%20artistic%20journey%3A%0A%0AWhat%20inspires%20my%20work%3A%0A">Submit Your Work <span aria-hidden="true">↗</span></a>
              </div>
            )}

            {activePanel === 'support' && (
              <div className="info-panel-content">
                <p className="eyebrow"><span className="eyebrow-line" /> Support the mission</p>
                <h2 id="info-panel-title">Help Creativity <em>Make a Difference</em></h2>
                <p className="info-lead">Your support can help create opportunities for artists and promote peace and nature awareness.</p>
                <div className="donation-status">This website does not accept or process donations. No verified payment channel or reporting process is published yet. Please wait for those details before contributing.</div>
              </div>
            )}
          </section>
        </div>
      )}

      {activeArtwork && (
        <div className="lightbox" role="presentation" onClick={() => setActiveArtwork(null)}>
          <div className="lightbox-panel" role="dialog" aria-modal="true" aria-label={activeArtwork.title} onClick={(event) => event.stopPropagation()}>
            <button className="lightbox-close" type="button" onClick={() => setActiveArtwork(null)} aria-label="Close artwork view">×</button>
            <img src={activeArtwork.image} alt={activeArtwork.alt} />
            <div className="lightbox-caption"><span>{activeArtwork.title}</span><span>{String(activeArtwork.id).padStart(2, '0')} / {String(artworks.length).padStart(2, '0')}</span></div>
            <div className="lightbox-controls">
              <button type="button" onClick={() => setActiveArtwork(artworks[(activeArtwork.id - 2 + artworks.length) % artworks.length])}>← Previous</button>
              <button type="button" onClick={() => setActiveArtwork(artworks[activeArtwork.id % artworks.length])}>Next →</button>
            </div>
          </div>
        </div>
      )}

      {heroStoryOpen && artworks[0] && (
        <div className="hero-story-overlay" role="presentation" onClick={() => setHeroStoryOpen(false)}>
          <article className="hero-story" role="dialog" aria-modal="true" aria-labelledby="hero-story-title" onClick={(event) => event.stopPropagation()}>
            <button className="hero-story-close" type="button" onClick={() => setHeroStoryOpen(false)} aria-label="Close Mugisha story">×</button>
            <div className="hero-story-image">
              <img src={artworks[0].image} alt="Mugisha standing in a painted Bigogwe mountain landscape" />
              <p>Bigogwe, Rwanda</p>
            </div>
            <div className="hero-story-copy">
              <p className="eyebrow"><span className="eyebrow-line" /> A story from the collection</p>
              <h2 id="hero-story-title">Mugisha —<br /><em>The Place Where I Feel Alive</em></h2>
              <p>Mugisha was fascinated by our photographs. What began as a simple conversation became a lesson we did not expect.</p>
              <p>He told us he would give anything to protect the farm from destruction. When we asked him why, his answer was simple:</p>
              <blockquote>“When I am in nature, I feel like this is the only place on Earth where I am truly alive.”</blockquote>
              <p>He had an aunt in Kigali, but the noise, crowded streets and suffocating air of the city had made him dislike it.</p>
              <p>For Mugisha, the countryside was not somewhere he had to escape from. It was somewhere he belonged.</p>
              <p>Perhaps we often misunderstand what it means to have a better life. We build bigger towns, wider roads and taller buildings, yet sometimes forget to protect the places that give us peace.</p>
              <p>Mugisha reminded us that nature is not just land to develop or resources to consume. It is a home, a source of belonging, and for some people, the very reason they feel alive.</p>
              <blockquote className="hero-story-reflection">“Maybe the question is not how far we can go in transforming nature, but how much of it we can preserve without losing ourselves.”</blockquote>
              <button type="button" className="hero-story-return" onClick={() => setHeroStoryOpen(false)}>Return to the gallery <span aria-hidden="true">↑</span></button>
            </div>
          </article>
        </div>
      )}
    </div>
  )
}

export default App
