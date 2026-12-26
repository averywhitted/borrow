import { router } from 'expo-router';
import { useState } from 'react';
import type { Book } from '../data/catalog';
import { addToShelf, CONDITIONS, ME, shelf, type Condition } from '../store/shelf';
import { BookCover } from './BookCover';
import { Sheet } from './Sheet';
import { T } from './T';
import { Button, Chips } from './ui';

/** The last step of adding a book: what shape it's in, then it's on the shelf. */
export function AddCopy({ book, onClose }: { book: Book; onClose: () => void }) {
  const [condition, setCondition] = useState<Condition>('Good');
  const added = shelf.use().some((c) => c.ownerId === ME && c.bookId === book.id);
  if (added) {
    return (
      <Sheet visible title="It’s on your shelf" onClose={onClose}>
        <BookCover book={book} width={100} />
        <T>Neighbors can ask for {book.title} now. You decide who gets it.</T>
        <Button label="See my library" tone="lend" onPress={() => { onClose(); router.dismissAll(); router.navigate('/library'); }} />
        <Button label="Add another" onPress={onClose} />
      </Sheet>
    );
  }
  return (
    <Sheet visible title={book.title} onClose={onClose}>
      <T v="strong">What shape is it in?</T>
      <Chips options={CONDITIONS} value={condition} onChange={setCondition} />
      <Button label="Put it on my shelf" icon="check" tone="lend" onPress={() => addToShelf(book, condition)} />
    </Sheet>
  );
}
