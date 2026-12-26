// Sample photos from Unsplash (free to use). A real client replaces the files in public/photos.
export default function Art({ name }) {
  return <img className="art" src={name} alt="" loading="lazy" width="80" height="80" />
}
