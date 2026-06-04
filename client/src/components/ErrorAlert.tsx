export function ErrorAlert({ message }: { message: string }) {
  return (
    <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700 text-sm">
      <strong className="font-semibold">Error: </strong>{message}
    </div>
  );
}
