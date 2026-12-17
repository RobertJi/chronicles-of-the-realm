/**
 * 主物质界里费伦以外的世界。一个世界一卷，内容在 src/content/worlds/<世界>/：
 * world.md 是卷首（概述、栏、原书插图），<栏>/<条>.md 是条目。新世界先在 settings.ts 登记。
 * 费伦是最早的一卷，自己一套（src/lib/faerun.ts），网址也一样是 /gazetteer/<id>/。
 */
export const worldHref = (world: string, section?: string, slug?: string) =>
  `/gazetteer/${world}/${section ? `${section}/` : ''}${slug ? `${slug}/` : ''}`;
