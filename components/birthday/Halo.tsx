type HaloProps = {
  /** true : lueur vive, false : lueur éteinte */
  active: boolean;
};

export default function Halo({ active }: HaloProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-[40%] h-[150%] w-[150%] -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-1000 ease-out"
      style={{
        background:
          "radial-gradient(circle, rgba(244,215,110,0.55) 0%, rgba(248,231,161,0.25) 40%, rgba(255,248,232,0) 70%)",
        opacity: active ? 1 : 0.15,
      }}
    />
  );
}
