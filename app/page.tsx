
export default function Home() {
  return (
    <main style={{
      minHeight: "100vh",
      background: "#0b0d12",
      color: "#f4f0e8",
      fontFamily: "Georgia, serif",
      padding: "40px",
    }}>
      <header style={{
        color: "#d7b879",
        letterSpacing: "5px",
        fontFamily: "Arial",
      }}>
        BOOKVERSE
      </header>

      <section style={{
        maxWidth: "900px",
        margin: "100px auto",
      }}>
        <p style={{color: "#d7b879"}}>
          A UNIVERSE OF IDEAS
        </p>
        <h1 style={{fontSize: "64px"}}>
          Stories that move you.
        </h1>
        <p style={{
          color: "#aab1bd",
          fontSize: "18px",
          lineHeight: 1.8,
        }}>
          Discover thoughtful digital books for
          curious minds, ambitious builders, and
          lifelong learners.
        </p>
        <a href="/book/the-one-person-business"
          style={{
            display: "inline-block",
            background: "#d7b879",
            color: "#17130d",
            padding: "15px 25px",
            textDecoration: "none",
            marginTop: "20px",
          }}>
          EXPLORE BOOKS
        </a>
      </section>
    </main>
  );
}
