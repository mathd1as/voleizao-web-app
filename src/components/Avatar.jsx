export default function Avatar({ user, size = 'md', className = '' }) {
  const sizes = {
    xs:  'w-7 h-7 text-xs',
    sm:  'w-9 h-9 text-sm',
    md:  'w-12 h-12 text-base',
    lg:  'w-16 h-16 text-xl',
    xl:  'w-24 h-24 text-3xl',
  }

  const fullName = [user?.name, user?.lastName].filter(Boolean).join(' ')
  const initials = fullName
    ? fullName.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()
    : '?'

  if (user?.photo) {
    return (
      <img
        src={user.photo}
        alt={user.name}
        className={`${sizes[size]} rounded-full object-cover flex-shrink-0 ${className}`}
      />
    )
  }

  const colors = [
    'bg-orange-400', 'bg-blue-400', 'bg-green-400',
    'bg-purple-400', 'bg-pink-400', 'bg-yellow-400',
  ]
  const colorIndex = user?.id
    ? user.id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % colors.length
    : 0

  return (
    <div className={`${sizes[size]} ${colors[colorIndex]} rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0 ${className}`}>
      {initials}
    </div>
  )
}
