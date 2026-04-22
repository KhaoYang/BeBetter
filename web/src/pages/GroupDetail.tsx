import { useParams } from 'react-router-dom';

export default function GroupDetail() {
  const { id } = useParams();

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Group Detail</h1>
      <p>This is the detail page for group: <strong>{id}</strong></p>
    </div>
  );
}