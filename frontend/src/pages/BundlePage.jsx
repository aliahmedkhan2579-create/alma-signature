import React from 'react';
import { PickYourBundle } from '../components/PickYourBundle';

export const BundlePage = () => {
  return (
    <div className="bg-[#070707] text-white min-h-screen">
      <PickYourBundle embedded={false} />
    </div>
  );
};

export default BundlePage;
