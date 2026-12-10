import { useState, useEffect, useRef } from 'react'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import './Blogs.css'

const AUTOPLAY_SPEED_MS = 3000

const scrollTrack = (track, direction) => {
  if (!track) return

  const slideWidth = track.firstElementChild?.getBoundingClientRect().width || track.clientWidth
  const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1
  const atStart = track.scrollLeft <= 0

  if (direction > 0 && atEnd) {
    track.scrollTo({ left: 0, behavior: 'smooth' })
  } else if (direction < 0 && atStart) {
    track.scrollTo({ left: track.scrollWidth, behavior: 'smooth' })
  } else {
    track.scrollBy({ left: direction * slideWidth, behavior: 'smooth' })
  }
}

const Blogs = () => {
  const [blogs, setBlogs] = useState([])
  const [isPaused, setIsPaused] = useState(false)
  const trackRef = useRef(null)
  const mediumUsername = import.meta.env.REACT_APP_MEDIUM_USERNAME

  useEffect(() => {
    const fetchBlogs = async () => {
      if (!mediumUsername) {
        console.error('Medium username not found in environment variables')
        return
      }

      try {
        const response = await fetch(
          `https://api.rss2json.com/v1/api.json?rss_url=https://medium.com/feed/@${mediumUsername}`
        )
        const data = await response.json()
        setBlogs(data.items)
      } catch (error) {
        console.error('Error fetching blogs:', error)
      }
    }

    fetchBlogs()
  }, [mediumUsername])

  useEffect(() => {
    if (isPaused || !blogs?.length) return undefined

    const intervalId = setInterval(() => scrollTrack(trackRef.current, 1), AUTOPLAY_SPEED_MS)
    return () => clearInterval(intervalId)
  }, [isPaused, blogs])

  const extractImageUrl = (content) => {
    const imgTagMatch = content.match(/<img[^>]+src="([^">]+)"/)
    return imgTagMatch ? imgTagMatch[1] : 'path/to/placeholder/image.jpg'
  }

  return (
    <section id='blogs' className='section blogs'>
      <h2 className='section__title'>Blogs</h2>
      {blogs && blogs.length > 0 ? (
        <div
          className='carousel-container'
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
        >
          <button
            type='button'
            className='carousel-arrow carousel-arrow--prev'
            aria-label='Previous blogs'
            onClick={() => scrollTrack(trackRef.current, -1)}
          >
            <ChevronLeftIcon />
          </button>
          <div
            ref={trackRef}
            className='carousel-track'
            tabIndex={0}
            role='region'
            aria-label='Blog posts'
          >
            {blogs.map((blog) => (
              <div key={blog.guid} className='carousel-slide'>
                <div className='blog-card'>
                  <img
                    src={blog.thumbnail || extractImageUrl(blog.content)}
                    alt={blog.title}
                    className='blog-image'
                  />
                  <div className='blog-content'>
                    <h3 className='blog-title'>{blog.title}</h3>
                    <p className='blog-description'>
                      {blog.description.replace(/<[^>]*>?/gm, '').substring(0, 100)}...
                    </p>
                    <a
                      href={blog.link}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='blog-link'
                    >
                      Read More
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button
            type='button'
            className='carousel-arrow carousel-arrow--next'
            aria-label='Next blogs'
            onClick={() => scrollTrack(trackRef.current, 1)}
          >
            <ChevronRightIcon />
          </button>
        </div>
      ) : (
        <p>No blogs available</p>
      )}
    </section>
  )
}

export default Blogs
