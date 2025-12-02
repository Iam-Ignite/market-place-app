export default function Home() {
  return (
    <main style={{ padding: '2rem', fontFamily: 'system-ui' }}>
      <h1>🚀 Marketplace API</h1>
      <p>Backend API for Local Service Marketplace App</p>
      <h2>API Endpoints:</h2>
      <ul>
        <li>
          <strong>tRPC API:</strong> <code>/api/trpc</code>
        </li>
      </ul>
      <h2>Status:</h2>
      <p style={{ color: 'green' }}>✅ Server is running</p>
      <h2>Available Routers:</h2>
      <ul>
        <li>auth - Authentication & user management</li>
        <li>category - Service categories</li>
        <li>provider - Service provider profiles & search</li>
        <li>booking - Booking management</li>
        <li>review - Reviews & ratings</li>
        <li>message - Real-time messaging</li>
      </ul>
    </main>
  );
}
