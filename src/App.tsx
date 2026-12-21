import { Route, Routes } from "react-router-dom";
import { styled } from "styled-components";
import Footer from "./component/molecules/Footer";
import Header from "./component/molecules/Header";
import { origin, pages } from "./routes";

function Page({ page }: { page: (typeof pages)[number] }) {
  const { path, component: Content, description } = page;
  const title = path === "/" ? page.title : `${page.title} | Yuta Morofuji`;
  const imagePath = path === "/" || path === "/About" ? "/Climatic" : path;
  const image = `${origin}/tile${imagePath}-tile.jpg`;

  return (
    <>
      <title>{title}</title>
      <link rel="canonical" href={origin + path} />
      <meta name="description" content={description} />
      <meta property="og:url" content={origin + path} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <Content />
    </>
  );
}

function App() {
  return (
    <Wrapper>
      <Header />
      <Routes>
        {pages.map((page) => (
          <Route key={page.path} path={page.path} element={<Page page={page} />} />
        ))}
        <Route
          path="*"
          element={<span style={{ fontSize: "48px" }}>404 Not Found</span>}
        />
      </Routes>
      <Footer />
    </Wrapper>
  );
}

export default App;

const Wrapper = styled.div`
  max-width: 100%;
  padding: 0px 6%;
  display: flex;
  flex-direction: column;
  justify-content: center;

  @media screen and (min-width: 1000px) {
    padding: 0px 14%;
  }

  @media screen and (max-width: 700px) {
    padding: 0px 40px;
  }
`;
