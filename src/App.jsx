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
    if (!activeArtwork && !heroStoryOpen) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setActiveArtwork(null)
        setHeroStoryOpen(false)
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
  }, [activeArtwork, heroStoryOpen])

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
          <a href="#for-artists">Artists</a>
          <a href="#about">About</a>
          <a href="#support">Support</a>
        </nav>
      </header>

      <main id="top">
        <section className="intro" aria-labelledby="page-title">
          <div className="intro-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> Bigogwe, Rwanda</p>
            <h1 id="page-title">Mugisha —<br /><em>The Place<br />Where I Feel Alive</em></h1>
            <p className="intro-description">A boy’s words about nature, belonging and the true meaning of a good life.</p>
            <button className="hero-story-link" type="button" onClick={() => setHeroStoryOpen(true)}>Discover the story <span aria-hidden="true">↓</span></button>
          </div>
          {artworks[0] && (
            <button
              className="feature-artwork"
              type="button"
              onClick={() => setHeroStoryOpen(true)}
              aria-label="Read the story of Mugisha — The Place Where I Feel Alive"
            >
              <img src={artworks[0].image} alt="A boy standing in a painted green mountain landscape" />
              <span className="feature-caption"><span>Featured story</span><strong>Mugisha — The Place Where I Feel Alive</strong></span>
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

        <section className="about-section" id="about" aria-labelledby="about-title">
          <div className="about-intro">
            <p className="eyebrow"><span className="eyebrow-line" /> Who we are</p>
            <h2 id="about-title">LAMP-STAND<br /><em>GALLERY</em></h2>
            <p className="about-tagline">A place to feel. A space to connect.</p>
            <p className="about-lead">Art has the power to take us beyond what we see. It allows us to feel what others experience, discover different perspectives and recognize the humanity we share.</p>
            <p className="about-body">LAMP-STAND GALLERY is an international creative space bringing together photography, painting, sculpture and artistic storytelling.</p>
            <p className="about-body">We believe that art can inspire peace, celebrate cultural diversity, raise awareness about environmental protection and give a voice to stories that deserve to be seen and heard.</p>
            <p className="about-body">Through photography, we capture the beauty, challenges and realities of our world. Through painting and other visual arts, we invite artists to express their imagination, emotions, identities and hopes.</p>
          </div>

          <div className="purpose-section" aria-labelledby="purpose-title">
            <div className="purpose-heading">
              <p className="eyebrow"><span className="eyebrow-line" /> Why we gather</p>
              <h3 id="purpose-title">Our Purpose</h3>
              <p>We want this gallery to be more than an exhibition space. We want it to become a meeting place for ideas, cultures, people and possibilities.</p>
              <p>Our work is guided by three commitments:</p>
            </div>
            <div className="commitment-grid">
              <article className="commitment-card"><span className="commitment-number">01</span><h4>Peace and Human Connection</h4><p>Using art to encourage understanding, respect, dialogue and peaceful coexistence across communities and cultures.</p></article>
              <article className="commitment-card"><span className="commitment-number">02</span><h4>Nature Conservation</h4><p>Celebrating the natural world and encouraging awareness, responsibility and action to protect our environment.</p></article>
              <article className="commitment-card"><span className="commitment-number">03</span><h4>Supporting Artists</h4><p>Creating visibility and opportunities for African artists and creative voices, including those whose talents and stories are often overlooked.</p></article>
            </div>
          </div>

          <div className="initiative-section">
            <p className="eyebrow"><span className="eyebrow-line" /> The people behind the space</p>
            <div className="initiative-copy">
              <h3>The Lampstand<br /><em>Initiative</em></h3>
              <div>
                <p>LAMP-STAND GALLERY is promoted and supported by the Lampstand Initiative, a refugee-led initiative committed to community development, creativity, peace and positive social change.</p>
                <p>Through its support for artists and creative expression, Lampstand seeks to contribute to a world where talent is recognized, cultural identity is valued, peace is encouraged and nature is protected.</p>
                <p>We are grateful for the support and vision of the Lampstand Initiative in helping make this creative space possible.</p>
              </div>
            </div>
          </div>

          <div className="together-section">
            <p className="eyebrow"><span className="eyebrow-line" /> Art brings us together</p>
            <h3>Some stories are felt<br />before they are spoken.</h3>
            <p>A photograph, a painting or a sculpture can communicate what words sometimes cannot.</p>
            <p>We welcome artists, photographers, storytellers, cultural organizations and people who believe in the power of creativity to make a positive difference.</p>
            <strong>This is a place to feel. This is a space to connect.<br />This is where stories find a home.</strong>
            <a href="#collection" className="text-link">Explore the collection <span aria-hidden="true">↑</span></a>
          </div>
        </section>

        <section className="participate-section" aria-label="Take part in the gallery">
          <article className="participate-card artist-card" id="for-artists">
            <p className="eyebrow"><span className="eyebrow-line" /> For artists</p>
            <h2>Your Story Deserves<br /><em>to Be Seen.</em></h2>
            <p>Are you a painter, photographer, sculptor or visual storyteller? We would love to discover your work.</p>
            <p>LAMP-STAND GALLERY welcomes creative voices from across Africa and beyond. Share your portfolio, introduce your artistic journey and tell us what inspires your work.</p>
            <p>Your art may inspire someone, start a conversation or change the way someone sees the world.</p>
            <strong>Share your talent. Let your story be seen.</strong>
            <a className="participate-link" href="mailto:karakurapatrick@gmail.com?subject=Artist%20submission%20-%20LAMP-STAND%20GALLERY&body=Hello%20LAMP-STAND%20GALLERY%2C%0A%0AI%27d%20like%20to%20share%20my%20work.%20My%20portfolio%20link%20is%3A%0A%0AMy%20artistic%20journey%3A%0A%0AWhat%20inspires%20my%20work%3A%0A">Contact the Gallery / Submit Your Work <span aria-hidden="true">↗</span></a>
          </article>

          <article className="participate-card support-card" id="support">
            <p className="eyebrow"><span className="eyebrow-line" /> Support the mission</p>
            <h2>Help Creativity Make<br /><em>a Difference.</em></h2>
            <p>Your support can help create opportunities for artists, organize exhibitions, encourage peaceful coexistence and build awareness of nature conservation.</p>
            <strong>Support art. Encourage peace. Protect nature.</strong>
            <div className="donation-transparency" aria-labelledby="donation-details-title">
              <h3 id="donation-details-title">Before you give</h3>
              <dl>
                <div><dt>Intended recipient</dt><dd>The Lampstand Initiative, identified as the Gallery's supporting initiative. Its exact legal recipient details and registration status have not been verified here; we do not describe it as a registered NGO.</dd></div>
                <div><dt>What support is for</dt><dd>Artist opportunities, exhibitions, peace and coexistence activities, and nature-conservation awareness.</dd></div>
                <div><dt>How it should be used</dt><dd>Contributions should be assigned to the activity communicated to supporters, with use-of-funds information shared transparently.</dd></div>
              </dl>
              <p className="donation-status">This website does not accept or process donations. We have not published a verified payment channel, activity budget or reporting process yet. Please wait for those details before contributing.</p>
            </div>
          </article>
        </section>
      </main>

      <footer className="site-footer"><a className="wordmark" href="#top"><span className="wordmark-icon" aria-hidden="true">L</span><span>Lampstand<span className="wordmark-light">Gallery</span></span></a><span>A place to feel. A space to connect.</span><a href="#top">Back to top ↑</a></footer>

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
