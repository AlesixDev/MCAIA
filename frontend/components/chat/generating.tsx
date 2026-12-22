import LatticeLoader from "@/components/reactbits/lattice-loader";

export function Generating() {
  return (
    <LatticeLoader
      label="Writing keyframes"
      shape="square"
      pattern="ripple"
      cellSize={7}
      color="rgb(var(--accent))"
      className="py-2"
      style={{ color: "rgb(var(--body))" }}
    />
  );
}
