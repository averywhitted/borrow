import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Border, Hue, Ink } from '../constants/theme';
import { ago, plural } from '../lib/dates';
import { nameOf } from '../store/neighbors';
import { addComment, averageStars, deleteComment, deleteReview, reviews, reviewsOf, saveReview, type Review } from '../store/reviews';
import { blocked } from '../store/saved';
import { ME, titleOf } from '../store/shelf';
import { usePalette } from '../store/theme';
import { Avatar } from './Avatar';
import { Icon } from './Icon';
import { Confirm, Sheet } from './Sheet';
import { T, useGround } from './T';
import { Button, Card, Field, IconButton, Section } from './ui';

const ALL = [1, 2, 3, 4, 5];

/** Filled and empty stars. The number is read out, not the stars. */
export function Stars({ n, size = 18 }: { n: number; size?: number }) {
  const ground = useGround();
  return (
    <View accessible accessibilityLabel={`${n} out of 5 stars`} style={{ flexDirection: 'row', gap: 1 }}>
      {ALL.map((i) => <Icon key={i} name="star" size={size} color={ground.text === Ink ? Ink : Hue.you} fill={i <= n ? Hue.you : undefined} />)}
    </View>
  );
}

const who = (id: string) => (id === ME ? 'You' : nameOf(id));

/** A small text button, with a full-size target. */
function Action({ label, onPress, hint }: { label: string; onPress: () => void; hint?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={hint ?? label} onPress={onPress} hitSlop={6} style={styles.action}>
      <T v="tag" style={{ textDecorationLine: 'underline' }}>{label}</T>
    </Pressable>
  );
}

function Person({ id, at, size = 36 }: { id: string; at: number; size?: number }) {
  const body = (
    <>
      <Avatar id={id} size={size} />
      <View style={{ flex: 1 }}><T v="bold">{who(id)}</T><T v="detail" sub>{ago(at)}</T></View>
    </>
  );
  if (id === ME) return <View style={styles.person}>{body}</View>;
  return <Pressable accessibilityRole="button" accessibilityLabel={`${who(id)}, ${ago(at)}. See their shelf`} onPress={() => router.push({ pathname: '/user/[id]', params: { id } })} style={styles.person}>{body}</Pressable>;
}

function ReviewCard({ review, onEdit }: { review: Review; onEdit: () => void }) {
  const p = usePalette();
  const [replying, setReplying] = useState(false);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const mine = review.byId === ME;
  const post = () => { addComment(review.id, text); setText(''); setReplying(false); };
  return (
    <Card style={{ gap: 10 }}>
      <View style={styles.top}><View style={{ flex: 1 }}><Person id={review.byId} at={review.at} /></View><Stars n={review.stars} /></View>
      {!!review.text && <T>{review.text}</T>}
      {review.comments.map((c) => (
        <View key={c.id} style={[styles.comment, { borderLeftColor: p.line }]}>
          <Person id={c.byId} at={c.at} size={28} />
          <T>{c.text}</T>
          {c.byId === ME && <Action label="Delete" hint="Delete your comment" onPress={() => deleteComment(c.id)} />}
        </View>
      ))}
      {replying ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1 }}><Field autoFocus placeholder={mine ? 'Add a comment' : `Reply to ${who(review.byId)}`} value={text} onChangeText={setText} onSubmitEditing={post} returnKeyType="send" maxLength={500} /></View>
          <IconButton icon="send" label="Post comment" tone="lend" square disabled={!text.trim()} onPress={post} />
        </View>
      ) : (
        <View style={{ flexDirection: 'row', gap: 18 }}>
          <Action label={mine ? 'Comment' : 'Reply'} hint={mine ? undefined : `Reply to ${who(review.byId)}`} onPress={() => setReplying(true)} />
          {mine && <Action label="Edit" hint="Edit your review" onPress={onEdit} />}
          {mine && <Action label="Delete" hint="Delete your review" onPress={() => setDeleting(true)} />}
        </View>
      )}
      <Confirm visible={deleting} title="Delete your review?" text="Any comments on it go too." action="Delete" onConfirm={() => deleteReview(review.id)} onClose={() => setDeleting(false)} />
    </Card>
  );
}

function ReviewSheet({ bookId, mine, onClose }: { bookId: string; mine?: Review; onClose: () => void }) {
  const [stars, setStars] = useState(mine?.stars ?? 0);
  const [text, setText] = useState(mine?.text ?? '');
  const ground = useGround();
  return (
    <Sheet visible title={`What did you think of ${titleOf(bookId)}?`} onClose={onClose}>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row' }}>
        {ALL.map((i) => (
          <Pressable key={i} accessibilityRole="radio" accessibilityState={{ checked: i === stars }} accessibilityLabel={plural(i, 'star')} onPress={() => setStars(i)} style={styles.star}>
            <Icon name="star" size={38} color={ground.text === Ink ? Ink : Hue.you} fill={i <= stars ? Hue.you : undefined} />
          </Pressable>
        ))}
      </View>
      <Field label="Your review" optional multiline value={text} onChangeText={setText} placeholder="No spoilers, please" maxLength={1500} />
      <Button label={!stars ? 'Pick your stars first' : mine ? 'Save' : 'Post review'} tone="lend" disabled={!stars} onPress={() => { saveReview(bookId, stars, text); onClose(); }} />
    </Sheet>
  );
}

/** Everyone's rating in one line, for under the title. */
export function Rating({ bookId }: { bookId: string }) {
  const list = reviewsOf(bookId, reviews.use(), blocked.use());
  const average = averageStars(list);
  const ground = useGround();
  if (!average) return null;
  return (
    <View accessible accessibilityLabel={`${average} out of 5 from ${plural(list.length, 'review')}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Icon name="star" size={20} color={ground.text === Ink ? Ink : Hue.you} fill={Hue.you} />
      <T v="bold">{average}</T><T sub>from {plural(list.length, 'neighbor')}</T>
    </View>
  );
}

const FIRST = 2;

/** What neighbors thought of a book, with room to answer. */
export function Reviews({ bookId }: { bookId: string }) {
  const list = reviewsOf(bookId, reviews.use(), blocked.use());
  const mine = list.find((r) => r.byId === ME);
  const [all, setAll] = useState(false);
  const [writing, setWriting] = useState(false);
  // My own review first, then the newest.
  const sorted = mine ? [mine, ...list.filter((r) => r !== mine)] : list;
  return (
    <Section title="What neighbors think" count={list.length || undefined}>
      {list.length === 0 && <T sub>No reviews yet. If you’ve read it, yours would be the first.</T>}
      {(all ? sorted : sorted.slice(0, FIRST)).map((r) => <ReviewCard key={r.id} review={r} onEdit={() => setWriting(true)} />)}
      {!all && sorted.length > FIRST && <Button small label={`See all ${sorted.length} reviews`} onPress={() => setAll(true)} />}
      {!mine && <Button small label="Write a review" onPress={() => setWriting(true)} />}
      {writing && <ReviewSheet bookId={bookId} mine={mine} onClose={() => setWriting(false)} />}
    </Section>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  person: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 36 },
  comment: { gap: 5, borderLeftWidth: Border, paddingLeft: 12 },
  action: { minHeight: 32, justifyContent: 'center', alignSelf: 'flex-start' },
  star: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
});
