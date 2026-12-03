import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { isProfileComplete, isStaff } from "@/lib/authz";
import { canEditRecipe, canViewRecipe } from "@/lib/recipe-edit/permissions";
import { buttonStyles } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";
import { Badge } from "@/components/ui/card";
import { LevelBadge } from "@/components/level/LevelBadge";
import { LikeButton } from "@/components/likes/LikeButton";
import { buildCommentTree } from "@/lib/commentTree";
import { CommentThread } from "@/components/comments/CommentThread";
import { ReviewPanel } from "@/components/recipes/ReviewPanel";
import { CopyForAiButton } from "@/components/recipes/CopyForAiButton";
import { formatRecipeForAi } from "@/lib/recipe-copy/format";

export default async function RecipeDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ recipeId: string }>;
  searchParams: Promise<{ edited?: string }>;
}) {
  const [{ recipeId }, { edited }] = await Promise.all([params, searchParams]);
  const session = await auth();
  const approved = session?.user.status === "APPROVED";

  const [recipe, rawComments, myCommentLikes, like, likeCount, canComment] = await Promise.all([
    prisma.recipe.findUnique({
      where: { id: recipeId },
      include: { submittedBy: { select: { xp: true } } },
    }),
    prisma.comment.findMany({
      where: { recipeId },
      include: {
        user: { select: { id: true, name: true, avatarUrl: true, xp: true } },
        _count: { select: { likes: true } },
      },
      orderBy: { createdAt: "asc" },
    }),
    session
      ? prisma.commentLike.findMany({
          where: { userId: session.user.id, comment: { recipeId } },
          select: { commentId: true },
        })
      : [],
    session
      ? prisma.like.findUnique({
          where: { userId_recipeId: { userId: session.user.id, recipeId } },
        })
      : null,
    prisma.like.count({ where: { recipeId } }),
    approved && session ? isProfileComplete(session.user.id) : false,
  ]);

  if (!recipe || !canViewRecipe(session?.user, recipe)) notFound();
  const canEdit = canEditRecipe(session?.user, recipe);
  // A pending recipe renders exactly as its live page will, for review.
  const preview = recipe.status === "PENDING";
  const isReviewer = preview && isStaff(session?.user.role);

  const likedIds = new Set(myCommentLikes.map((l) => l.commentId));
  const comments = buildCommentTree(
    rawComments.map((c) => ({
      id: c.id,
      parentId: c.parentId,
      body: c.body,
      createdAt: c.createdAt,
      user: c.user,
      likeCount: c._count.likes,
      likedByMe: likedIds.has(c.id),
    }))
  );

  return (
    <article>
      {edited && canEdit && (
        <div className="mb-6 rounded-3xl bg-status-lime-background p-4 text-body-regular text-status-lime-text">
          Your changes are saved.
        </div>
      )}
      {preview && (
        <ReviewPanel
          recipeId={recipe.id}
          isReviewer={isReviewer}
          submittedAt={recipe.createdAt}
        />
      )}
      {recipe.photoUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={recipe.photoUrl}
          alt={recipe.title}
          className="mb-6 h-56 w-full rounded-3xl object-cover sm:h-72"
        />
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Badge>{recipe.category}</Badge>
        {recipe.tags.map((tag) => (
          <Badge key={tag}>{tag}</Badge>
        ))}
      </div>

      <div className="mt-3 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-title-1-semibold break-words text-text-primary">{recipe.title}</h1>
          <p className="mt-1 text-body-regular text-text-secondary">
            Submitted by{" "}
            {recipe.submittedById ? (
              <Link
                href={`/profile/${recipe.submittedById}`}
                className="text-button-ghost-foreground hover:underline"
              >
                {recipe.submitterName}
              </Link>
            ) : (
              recipe.submitterName
            )}
            {recipe.submittedBy && <LevelBadge xp={recipe.submittedBy.xp} className="ml-1.5" />}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {canEdit && (
            <Link
              href={`/recipes/${recipe.id}/edit`}
              className={cx(buttonStyles.base, buttonStyles.size.medium, buttonStyles.variant.secondary, "px-3 max-sm:min-h-11")}
            >
              Edit
            </Link>
          )}
          {approved && !preview ? <LikeButton recipeId={recipe.id} isLiked={Boolean(like)} likeCount={likeCount} /> : <span className="whitespace-nowrap text-body-regular text-text-secondary">♡ {likeCount}</span>}
        </div>
      </div>

      <div className="mt-4">
        <CopyForAiButton text={formatRecipeForAi(recipe)} className="max-sm:w-full" />
      </div>

      <div className="mt-8 grid gap-8 sm:grid-cols-[1fr_2fr]">
        <section>
          <h2 className="mb-2 text-title-3-semibold text-text-primary">Ingredients</h2>
          <ul className="space-y-1 text-body-regular break-words text-text-primary">
            {recipe.ingredients
              .split("\n")
              .filter(Boolean)
              .map((line, i) => (
                <li key={i}>{line}</li>
              ))}
          </ul>
        </section>
        <section>
          <h2 className="mb-2 text-title-3-semibold text-text-primary">Instructions</h2>
          <p className="whitespace-pre-line break-words text-body-regular text-text-primary">{recipe.instructions}</p>
        </section>
      </div>

      {preview ? (
        <p className="mt-10 border-t border-separator-border pt-6 text-body-regular text-text-secondary">
          Likes and comments open once the recipe is published.
        </p>
      ) : (
        <CommentThread
          recipeId={recipe.id}
          comments={comments}
          totalComments={rawComments.length}
          canComment={canComment}
          canModerate={isStaff(session?.user.role)}
          viewOnly={!approved}
        />
      )}
    </article>
  );
}
