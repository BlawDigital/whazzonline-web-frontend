import logo from "../../assets/images/logo.jpg";
// The supplied logo has generous canvas padding; crop its canvas in layout.
export function BrandLogo() {
  return (
    <span
      className="brand-logo"
      style={{
        display: "inline-block",
        position: "relative",
        width: 120,
        height: 36,
        overflow: "hidden",
        verticalAlign: "middle",
      }}
    >
      <img
        src={logo}
        alt="WhazzOnline"
        style={{
          position: "absolute",
          width: 164,
          maxWidth: "none",
          height: 143,
          left: -23,
          top: -50,
          objectFit: "fill",
        }}
      />
    </span>
  );
}
