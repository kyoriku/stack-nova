import { PostItem } from './PostItem';

export const PostsList = ({ posts, prefetchPost }) => (
  <section aria-label="Posts">
    <ul className="card divide-y divide-gray-200 dark:divide-gray-800 overflow-hidden">
      {posts.map((post) => (
        <li key={post.id}>
          <PostItem post={post} prefetchPost={prefetchPost} />
        </li>
      ))}
    </ul>
  </section>
);
