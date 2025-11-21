import { useState } from 'react';

export const Upload = () => {
  const [preview, setPreview] = useState('/images/profile-placeholder.png');

  const handleChange = e => {
    const file = e.target.files[0];
    if(file){
      const reader = new FileReader();
      reader.onload = e => setPreview(e.target.result);
      reader.readAsDataURL(file);
    }
  }

  return (
    <main>
      <h1>Upload Profile/Images</h1>
      <input type="file" onChange={handleChange} />
      <img src={preview} alt="Preview"/>
    </main>
  );
};
