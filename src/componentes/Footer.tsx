export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer" id="contato">
      <div>
        <h3>AF Sacolas</h3>
        <p>Artesanato industrial de luxo.</p>
      </div>

      <div>
        <p>© {currentYear} AF Sacolas</p>
      </div>
    </footer>
  );
}
