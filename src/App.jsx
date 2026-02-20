import { posts } from './data/photos'

export default function App() {
  const stories = posts.slice(0, 6)

  const handleStoryClick = (id) => {
    const target = document.getElementById(`post-${id}`)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <h1>Welcome to my travel blog</h1>
        <p>Where I'm sharing the most beautiful moments from my journey.</p>
      </header>

      <main className="layout">
        <section className="feed">
          <div className="stories">
            {stories.map((story) => (
              <button
                key={story.id}
                type="button"
                className="story"
                onClick={() => handleStoryClick(story.id)}
              >
                <div className="story__image">
                  <img src={story.src} alt={story.title} loading="lazy" />
                </div>
                <span>{story.title}</span>
              </button>
            ))}
          </div>

          <div className="posts">
            {posts.map((post, index) => (
              <article
                key={post.id}
                id={`post-${post.id}`}
                className="post"
                style={{
                  '--accent': post.accent,
                  '--delay': `${index * 80}ms`
                }}
              >
                <div className="post__image">
                  <img src={post.src} alt={post.title} loading="lazy" />
                </div>
                <div className="post__body">
                  <div className="post__header">
                    <div>
                      <h3>{post.title}</h3>
                      <p className="post__location">{post.location}</p>
                    </div>
                    <span className="post__date">{post.date}</span>
                  </div>
                  <p className="post__desc">{post.description}</p>
                  <div className="post__meta">
                    <span>Likes {post.likes}</span>
                    <span>Comments {post.comments}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
