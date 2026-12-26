import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Avatar } from '../../components/Avatar';
import { BookCover } from '../../components/BookCover';
import { goBack, Screen } from '../../components/Screen';
import { T } from '../../components/T';
import { Button, Empty, IconButton, Section } from '../../components/ui';
import { isAvailable, loans } from '../../store/loans';
import { getNeighbor, nameOf } from '../../store/neighbors';
import { blocked } from '../../store/saved';
import { getBook, shelf } from '../../store/shelf';

export default function NeighborScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const person = getNeighbor(id);
  const isBlocked = blocked.use().includes(id);
  const copies = shelf.use().filter((c) => c.ownerId === id);
  const back = loans.use().filter((l) => l.lenderId === id && l.status === 'returned').length;
  if (!person) return <Screen nav="back"><Empty title="We can’t find that neighbor" text="They may have left Borrow." action="Go back" onAction={goBack} /></Screen>;
  const name = nameOf(id);
  return (
    <Screen
      title={person.name} nav="back"
      right={<IconButton icon="more" label={`Options for ${name}`} onPress={() => router.push({ pathname: '/thread/settings', params: { id } })} />}
      footer={!isBlocked && <Button label={`Message ${name}`} icon="chat" tone="lend" onPress={() => router.push({ pathname: '/thread/[id]', params: { id } })} />}
    >
      <View style={styles.row}>
        <Avatar id={id} size={72} />
        <View style={{ flex: 1, gap: 2 }}>
          <T v="strong">{person.walk} min walk</T>
          <T sub>Lent {person.lent + back} books</T>
          {person.pronouns && <T sub>{person.pronouns}</T>}
        </View>
      </View>
      {person.bio && <T>{person.bio}</T>}
      {isBlocked ? <T>You blocked {name}, so their books are hidden.</T> : (
        <Section title={`On ${name}’s shelf`} count={copies.length} gap={16}>
          {copies.length === 0 && <T sub>{name} hasn’t added any books yet.</T>}
          <View style={styles.grid}>
            {copies.map((c) => {
              const book = getBook(c.bookId);
              if (!book) return null;
              const free = isAvailable(c.bookId, id);
              return (
                <Pressable key={c.bookId} accessibilityRole="button" accessibilityLabel={`${book.title} by ${book.author}. ${free ? 'Free to borrow' : 'Lent out'}`} onPress={() => router.push({ pathname: '/book/[id]', params: { id: book.id } })} style={{ width: 100 }}>
                  <BookCover book={book} width={100} shadow={4} />
                  <T v="tag" numberOfLines={2} style={{ marginTop: 9 }}>{book.title}</T>
                  <T v="detail" sub>{free ? c.condition : 'Lent out'}</T>
                </Pressable>
              );
            })}
          </View>
        </Section>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 22, rowGap: 20 },
});
