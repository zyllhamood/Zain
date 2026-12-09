import { ChakraProvider } from '@chakra-ui/react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { lazy, Suspense } from 'react';

/* The site is static now: works come from public/works + src/astra/works.js, no backend calls.
   The old admin/upload screens (Login, Control, Create*, EditVideo, AllPhotos, AllVideos) are no longer routed. */
const HomeAstra = lazy(() => import('./screens/Home_Astra'));
const WorksAstra = lazy(() => import('./screens/Works_Astra'));

function App() {
  const location = useLocation();
  return (
    <ChakraProvider>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Navigate replace to={{ pathname: '/astra', search: location.search, hash: location.hash }} />} />
          <Route path="/astra" element={<HomeAstra />} />
          <Route path="/opus" element={<HomeAstra />} />
          <Route path="/works" element={<WorksAstra />} />
          <Route path="/all-photos" element={<Navigate replace to="/works?type=photo" />} />
          <Route path="/all-videos" element={<Navigate replace to="/works?type=video" />} />
          <Route path="*" element={<Navigate replace to="/" />} />
        </Routes>
      </Suspense>
    </ChakraProvider>
  );
}

export default App;
