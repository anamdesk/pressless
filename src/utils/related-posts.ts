interface PostLike {
  id: string;
  data: { category?: string; tags?: string[] };
}

/** Posts that share the category or a tag with `post`, in the order given, without `post` itself. */
export function relatedPosts<T extends PostLike>(post: T, posts: T[], limit = 3): T[] {
  return posts
    .filter((other) => {
      if (other.id === post.id) return false;
      const sameCategory = post.data.category && other.data.category === post.data.category;
      const sharedTag = post.data.tags?.some((tag) => other.data.tags?.includes(tag));
      return sameCategory || sharedTag;
    })
    .slice(0, limit);
}
