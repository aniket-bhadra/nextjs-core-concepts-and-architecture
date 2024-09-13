export default function sidebarLayout({ children, left, right }) {
  const isLogin = true;
  return (
    <section>
      {left}
      {children}
      {right}
      {/* {isLogin ? left : right} */}
    </section>
  );
}
