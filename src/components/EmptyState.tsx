interface Props {
  message?: string;
}

export default function EmptyState({ message = 'Nothing here yet. Type a bill below.' }: Props) {
  return (
    <div className="flex items-center justify-center px-4 py-16">
      <p className="text-sm text-muted dark:text-[#8B8A83] text-center">
        {message}
      </p>
    </div>
  );
}
