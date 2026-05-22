const Footer = () => {
  return (
    <div className="h-[5dvh] flex bg-background/80 justify-around items-center relative z-10">
      <p className="text-center text-muted-foreground/60 text-sm py-[0.71%]">
        © {new Date().getFullYear()} Game made by João Guilherme. All rights
        reserved.
      </p>
      <p className="text-center text-muted-foreground/40 text-xs">
        This is a simple clicker game built with React and TypeScript.
      </p>
      <div className="text-center text-muted-foreground/40 text-xs">
        <ul>
          <li>
            Código em:{" "}
            <a
              href="https://github.com/joaoguilherme/clicker-game"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:underline"
            >
              GitHub
            </a>
          </li>
          <li>
            Fale comigo:{" "}
            <a
              href="https://www.instagram.com/joaogui.silvaeugenio/"
              className="text-blue-500 hover:underline"
            >
              joaogui.silvaeugenio
            </a>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Footer;
