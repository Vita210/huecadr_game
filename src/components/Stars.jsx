export default function Stars({ n }) {
  return (
    <div className="stars" role="img" aria-label={`${n} of 3 stars`}>
      {[0, 1, 2].map((i) => (
        <svg key={i} style={{ '--d': `${400 + i * 180}ms` }} width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill={i < n ? '#e9c46a' : 'none'} stroke={i < n ? '#e9c46a' : '#a5a39c'} strokeWidth="1.6" strokeLinejoin="round">
          <path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />
        </svg>
      ))}
    </div>
  );
}
