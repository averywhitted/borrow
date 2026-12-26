import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Image, KeyboardAvoidingView, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Border, Hue, Ink } from '../constants/theme';
import { openWith } from '../lib/loanText';
import { getPhoto, type Photo } from '../lib/photo';
import { isAvailable, loans, needsMyAnswer } from '../store/loans';
import { getNeighbor, nameOf } from '../store/neighbors';
import { blocked } from '../store/saved';
import { getBook, ME, shelf } from '../store/shelf';
import { usePalette } from '../store/theme';
import { markRead, sendMessage, sendPhoto, threads } from '../store/threads';
import { Avatar } from './Avatar';
import { BookCover } from './BookCover';
import { LoanCard, LoanRow } from './LoanCard';
import { goBack, useTopSpace } from './Screen';
import { Sheet } from './Sheet';
import { Bold, GroundContext, T, useGround } from './T';
import { Button, Card, Empty, Field, IconButton } from './ui';

/** The photo itself, at its own shape, in the bubble's outline. */
function PhotoBubble({ photo, mine }: { photo: Photo; mine: boolean }) {
  const ground = useGround();
  return (
    <View style={[styles.photo, mine ? styles.mine : styles.theirs, { boxShadow: `4px 4px 0px ${ground.shadow}` }]}>
      <Image source={{ uri: photo.uri }} accessible accessibilityLabel={mine ? 'Photo you sent' : 'Photo they sent'} style={{ width: 220, aspectRatio: Math.min(2, Math.max(0.6, photo.width / photo.height)) }} />
    </View>
  );
}

function Bubble({ text, mine, bookId }: { text: string; mine: boolean; bookId?: string }) {
  const ground = useGround();
  const book = getBook(bookId);
  return (
    <GroundContext.Provider value={mine ? Bold : ground}>
      <View style={[styles.bubble, mine ? styles.mine : styles.theirs, { backgroundColor: mine ? Hue.lend : ground.surface, boxShadow: `4px 4px 0px ${ground.shadow}` }]}>
        <T accessibilityLabel={`${mine ? 'You' : 'They'} said: ${text}`}>{text}</T>
        {book && <BookCover book={book} width={86} style={{ marginTop: 8 }} />}
      </View>
    </GroundContext.Provider>
  );
}

/** Everything between me and one neighbor: the loan on top, then what we said. */
export function Conversation({ neighborId, pane, draft }: { neighborId: string; pane?: boolean; draft?: string }) {
  const thread = threads.use().find((t) => t.neighborId === neighborId);
  const [first, ...others] = openWith(neighborId, loans.use());
  const isBlocked = blocked.use().includes(neighborId);
  const mine = shelf.use().filter((c) => c.ownerId === ME && isAvailable(c.bookId, ME));
  const [text, setText] = useState(draft ?? '');
  const [adding, setAdding] = useState<'menu' | 'book' | null>(null);
  const [problem, setProblem] = useState<string>();
  const scroll = useRef<ScrollViewInstance>(null);
  // Open on the newest message, unless the loan at the top is waiting for my answer.
  const toEnd = useRef(!first || !needsMyAnswer(first));
  const p = usePalette();
  const top = useTopSpace();
  const { bottom } = useSafeAreaInsets();
  const unread = thread?.unread;
  useEffect(() => { if (unread) markRead(neighborId); }, [neighborId, unread]);

  const person = getNeighbor(neighborId);
  if (!person) return <View style={{ flex: 1, backgroundColor: p.bg, paddingTop: top, padding: 20 }}><Empty title="We can’t find that neighbor" text="They may have left Borrow." action={pane ? undefined : 'Go back'} onAction={goBack} /></View>;

  const name = nameOf(neighborId);
  const send = () => {
    if (!text.trim()) return;
    toEnd.current = true;
    sendMessage(neighborId, text.trim());
    setText('');
  };
  // The menu stays up behind the picker: iOS can't open one while a sheet is closing.
  const addPhoto = async (from: 'camera' | 'library') => {
    setProblem(undefined);
    try {
      const photo = await getPhoto(from);
      if (photo === 'denied') { setProblem('Borrow can’t use the camera. You can turn it on in Settings.'); return; }
      if (!photo) return;
      toEnd.current = true;
      sendPhoto(neighborId, photo);
      setAdding(null);
    } catch {
      setProblem(from === 'camera' ? 'The camera didn’t open. Try choosing a photo instead.' : 'That photo didn’t open. Try another one.');
    }
  };
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: p.bg }}>
      <View style={[styles.head, { paddingTop: top - 2, borderBottomColor: p.line }]}>
        {!pane && <IconButton icon="back" label="Back" onPress={goBack} />}
        <Avatar id={neighborId} size={46} />
        <View style={{ flex: 1 }}>
          <T v="section" numberOfLines={1}>{name}</T>
          <T v="detail" sub>{person.walk} min walk</T>
        </View>
        <IconButton icon="more" label="Conversation options" onPress={() => router.push({ pathname: '/thread/settings', params: { id: neighborId } })} />
      </View>
      <ScrollView
        ref={scroll} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" contentContainerStyle={styles.list}
        onContentSizeChange={() => {
          if (toEnd.current) scroll.current?.scrollToEnd({ animated: false });
          toEnd.current = false;
        }}
      >
        {first && <LoanCard key={first.id} loan={first} />}
        {others.map((l) => <LoanRow key={l.id} loan={l} />)}
        {!first && !thread?.messages.length && <Empty title={`Say hello to ${name}`} text="Ask about a book, or just say hi." />}
        {thread?.messages.map((m) => (m.from === 'note'
          ? <T key={m.id} v="detail" sub>{m.text}</T>
          : m.photo ? <PhotoBubble key={m.id} photo={m.photo} mine={m.from === 'me'} />
          : <Bubble key={m.id} text={m.text} mine={m.from === 'me'} bookId={m.bookId} />))}
      </ScrollView>
      <View style={[styles.composer, { backgroundColor: p.bg, borderTopColor: p.line, paddingBottom: (pane ? 0 : bottom) + 12 }]}>
        {isBlocked
          ? <T style={{ flex: 1 }}>You blocked {name}. Unblock them in the options to write again.</T>
          : (
            <>
              <IconButton icon="plus" label="Add to message" tone="you" onPress={() => { setProblem(undefined); setAdding('menu'); }} />
              <View style={{ flex: 1 }}><Field placeholder={`Message ${name}`} value={text} onChangeText={setText} onSubmitEditing={send} submitBehavior="submit" returnKeyType="send" /></View>
              <IconButton icon="send" label="Send" tone="lend" square onPress={send} disabled={!text.trim()} />
            </>
          )}
      </View>
      {/* One sheet that changes, because iOS drops a sheet opened while another closes. */}
      <Sheet visible={!!adding} title={adding === 'book' ? `Offer ${name} a book` : 'Add to your message'} onClose={() => setAdding(null)}>
        {adding !== 'book' && (
          <>
            <Button label="Take a photo" icon="camera" onPress={() => addPhoto('camera')} />
            <Button label="Choose a photo" icon="photo" onPress={() => addPhoto('library')} />
            <Button label="Offer a book" icon="library" onPress={() => setAdding('book')} />
            {problem && <T v="bold" accessibilityLiveRegion="polite">{problem}</T>}
          </>
        )}
        {adding === 'book' && mine.length === 0 && <T sub>Nothing on your shelf is free to lend right now.</T>}
        {adding === 'book' && mine.map(({ bookId }) => {
          const book = getBook(bookId)!;
          return (
            <Card key={bookId} label={`Offer ${book.title}`} onPress={() => { toEnd.current = true; sendMessage(neighborId, `Would you like to borrow ${book.title}?`, bookId); setAdding(null); }} style={styles.offer}>
              <BookCover book={book} width={36} />
              <View style={{ flex: 1 }}><T v="strong">{book.title}</T><T v="detail" sub>{book.author}</T></View>
            </Card>
          );
        })}
      </Sheet>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 18, paddingBottom: 13, borderBottomWidth: Border },
  list: { width: '100%', maxWidth: 680, alignSelf: 'center', padding: 20, gap: 16 },
  bubble: { maxWidth: '82%', borderWidth: Border, borderColor: Ink, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11 },
  photo: { borderWidth: Border, borderColor: Ink, borderRadius: 14, overflow: 'hidden' },
  mine: { alignSelf: 'flex-end', borderBottomRightRadius: 0 },
  theirs: { alignSelf: 'flex-start', borderBottomLeftRadius: 0 },
  composer: { flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: Border, paddingHorizontal: 16, paddingTop: 12 },
  offer: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10 },
});
