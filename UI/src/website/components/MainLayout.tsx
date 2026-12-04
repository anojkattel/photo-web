import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from './Footer';
import Main from "./Main";
function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col">

      <Header />

      <Main>
        <Outlet/>
      </Main>

      <Footer />

    </div>
  );
}

export default MainLayout;