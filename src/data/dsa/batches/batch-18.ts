import type { DSACodingProblem } from "@/types/dsa";

export const DSA_BATCH_18: DSACodingProblem[] = [
  {
    id: "hand-of-straights",
    sequenceNumber: 335,
    moduleOrder: 15,
    moduleSlug: "heaps",
    moduleTitle: "Heaps",
    topicId: "heaps--faqs",
    topicTitle: "FAQs",
    title: "Hand of Straights",
    difficulty: "Core",
    topicTags: ["Heaps", "Greedy Algorithms", "Arrays", "Hashing"],
    patternTags: ["Greedy Choice", "Sort and Scan"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/hand-of-straights",
      leetcodeUrl: "https://leetcode.com/problems/hand-of-straights/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `hand` representing card values and an integer `groupSize`, determine whether Alice can rearrange all cards into groups where every group has size `groupSize` and consists of `groupSize` consecutive integers.",
      inputFormat:
        "An integer array `hand` of card values and an integer `groupSize`.",
      outputFormat:
        "Return `true` if `hand` can be partitioned into valid consecutive groups of length `groupSize`; otherwise return `false`.",
      constraints: [
        "1 <= hand.length <= 10^4",
        "0 <= hand[i] <= 10^9",
        "1 <= groupSize <= hand.length",
      ],
      examples: [
        {
          input: "hand = [1, 2, 3, 6, 2, 3, 4, 7, 8], groupSize = 3",
          output: "true",
          explanation:
            "The cards can be partitioned into three consecutive groups of size 3: [1, 2, 3], [2, 3, 4], and [6, 7, 8].",
        },
        {
          input: "hand = [1, 2, 3, 4, 5], groupSize = 4",
          output: "false",
          explanation:
            "Total card count 5 is not divisible by groupSize 4, so no complete partition is possible.",
        },
      ],
      starterSignatureNote:
        "C++: `bool isNStraightHand(vector<int>& hand, int groupSize)` | Java: `public boolean isNStraightHand(int[] hand, int groupSize)`.",
    },
    bruteForce: {
      label: "Sort and Greedily Mark Consecutive Cards",
      intuition: {
        thinking:
          "If a valid partition exists, the smallest remaining card in `hand` cannot be the middle or end of any consecutive group—it must be the start of a group. Sorting the cards lets us always locate the earliest unused card easily.",
        coreIdea:
          "Sort `hand` in non-decreasing order and maintain a boolean `used` array. Repeatedly pick the first unused index `i`, treat `hand[i]` as `start`, and linearly scan forward to match `start + 1, start + 2, ..., start + groupSize - 1`.",
        whyItWorks:
          "Because `start` is the global minimum among all remaining cards, no smaller value exists to precede it, forcing `start` to begin a group `[start, start + groupSize - 1]`. If any required consecutive value is missing, no valid partition exists.",
      },
      visual: {
        title: "Sorted Array Greedy Marking on [1, 2, 2, 3, 3, 4, 6, 7, 8]",
        caption: "Each group starts at the leftmost unused card and scans right to consume groupSize consecutive values.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", highlight: "success" },
            { index: "1", value: "2", highlight: "success" },
            { index: "2", value: "2", highlight: "warn" },
            { index: "3", value: "3", highlight: "success" },
            { index: "4", value: "3", highlight: "warn" },
            { index: "5", value: "4", highlight: "warn" },
            { index: "6", value: "6", highlight: "accent" },
            { index: "7", value: "7", highlight: "accent" },
            { index: "8", value: "8", highlight: "accent" },
          ],
          pointers: [
            { label: "g1 start", cellIndex: 0, color: "success" },
            { label: "g2 start", cellIndex: 2, color: "warn" },
            { label: "g3 start", cellIndex: 6, color: "accent" },
          ],
          bracket: { from: 0, to: 3, label: "Group 1: [1, 2, 3]" },
        },
        components: [
          {
            label: "Sorted Card Array",
            desc: "Arranges `[1, 2, 2, 3, 3, 4, 6, 7, 8]` so the smallest unused value is always at the lowest free index.",
          },
          {
            label: "Used Mask & Linear Scan",
            desc: "Marks consumed cards to skip duplicates like the second `2` until the next group begins.",
          },
        ],
        walkthroughSteps: [
          "Check `9 % 3 == 0` and sort `hand` into `[1, 2, 2, 3, 3, 4, 6, 7, 8]`.",
          "Start at index 0 (`1`), scan right to mark `2` (idx 1) and `3` (idx 3) as used.",
          "Next unused is index 2 (`2`), scan right to mark `3` (idx 4) and `4` (idx 5).",
          "Next unused is index 6 (`6`), scan right to mark `7` (idx 7) and `8` (idx 8); return `true`.",
        ],
      },
      algorithm: {
        steps: [
          "If `hand.size() % groupSize != 0`, return `false` immediately.",
          "Sort `hand` in ascending order and initialize `used` of size `n` to `false`.",
          "Iterate `i` from `0` to `n - 1`; skip indices where `used[i]` is already `true`.",
          "For an unused `hand[i]`, mark `used[i] = true` and try to find `groupSize - 1` consecutive cards `hand[i] + 1, ..., hand[i] + groupSize - 1` by scanning right from `i + 1`. If any is missing, return `false`.",
          "Return `true` after all cards are successfully grouped.",
        ],
        pseudocode: `function isNStraightHand(hand, groupSize):
    if length(hand) % groupSize != 0: return false
    sort(hand)
    used = array(length(hand), false)
    for i from 0 to length(hand) - 1:
        if used[i]: continue
        used[i] = true
        need = hand[i] + 1
        found = 1
        j = i + 1
        while j < length(hand) and found < groupSize:
            if not used[j] and hand[j] == need:
                used[j] = true
                need += 1
                found += 1
            j += 1
        if found < groupSize: return false
    return true`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    bool isNStraightHand(vector<int>& hand, int groupSize) {
        int n = static_cast<int>(hand.size());
        if (n % groupSize != 0) return false;
        if (groupSize == 1) return true;

        vector<int> sortedHand = hand;
        sort(sortedHand.begin(), sortedHand.end());
        vector<bool> used(n, false);

        for (int i = 0; i < n; ++i) {
            if (used[i]) continue;
            used[i] = true;
            int need = sortedHand[i] + 1;
            int count = 1;

            // Linearly scan forward for the remaining groupSize - 1 consecutive cards
            for (int j = i + 1; j < n && count < groupSize; ++j) {
                if (!used[j] && sortedHand[j] == need) {
                    used[j] = true;
                    ++need;
                    ++count;
                }
            }
            if (count < groupSize) return false;
        }
        return true;
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean isNStraightHand(int[] hand, int groupSize) {
        int n = hand.length;
        if (n % groupSize != 0) return false;
        if (groupSize == 1) return true;

        int[] sorted = hand.clone();
        Arrays.sort(sorted);
        boolean[] used = new boolean[n];

        for (int i = 0; i < n; i++) {
            if (used[i]) continue;
            used[i] = true;
            int need = sorted[i] + 1;
            int count = 1;

            // Linearly scan forward for consecutive values
            for (int j = i + 1; j < n && count < groupSize; j++) {
                if (!used[j] && sorted[j] == need) {
                    used[j] = true;
                    need++;
                    count++;
                }
            }
            if (count < groupSize) return false;
        }
        return true;
    }
}`,
        lineByLineNotes: [
          "Working on a cloned/copied array keeps the caller's input `hand` unmodified across test runs.",
          "The early `groupSize == 1` check short-circuits trivially valid single-card partitions in `O(1)`.",
        ],
        equivalenceNote:
          "Both C++ and Java sort a local copy, track consumed indices with a boolean array, and greedily scan right to verify each group.",
      },
      complexity: {
        time: "O(N^2)",
        space: "O(N)",
        timeExplanation:
          "Sorting takes `O(N log N)`, and for each of up to `N / groupSize` groups, the inner linear scan can traverse up to `O(N)` cards, giving `O(N^2)` worst-case time when duplicates are clustered.",
        spaceExplanation:
          "Stores a sorted copy of length `N` and a boolean `used` array of length `N`.",
      },
    },
    optimized: {
      label: "Min-Heap with Frequency Map",
      intuition: {
        thinking:
          "Scanning past duplicate values and already-used indices wastes time. Instead of keeping cards in a flat array, we can count frequencies in a hash map and keep distinct card values in a min-heap so we always retrieve the exact minimum active card in O(1) peek / O(log U) pop.",
        coreIdea:
          "Populate a hash map `freq[card]` and insert every unique card value into a min-heap. While the min-heap is non-empty, peek its smallest value `start`; if `freq[start] == 0`, pop it lazily. Otherwise decrement `freq[start + offset]` for `offset = 0 .. groupSize - 1`.",
        whyItWorks:
          "Every group must begin at the smallest card with positive remaining count. Decrementing consecutive keys directly in the hash map verifies existence in `O(1)` average time without scanning through skipped duplicates.",
        bruteForceBottleneck:
          "Re-scanning already-marked elements and duplicate cards in a sorted array causes `O(N^2)` worst-case time.",
        eliminatedWork:
          "Eliminates repeated linear scans over duplicates by aggregating identical cards into `O(1)` frequency counters and querying the smallest active key via a min-heap.",
        techniqueUsed: "Min-Heap (Priority Queue) + Hash Map Frequency Counting",
        comparisonWithBruteForce:
          "Improves worst-case runtime from `O(N^2)` to `O(N log U)` where `U <= N` is the number of distinct card values.",
      },
      visual: {
        title: "Min-Heap + Frequency Map on [1, 2, 3, 6, 2, 3, 4, 7, 8]",
        caption: "Min-heap yields the smallest active card; hash map validates and decrements consecutive keys in O(1).",
        spec: {
          kind: "tree",
          viewBoxWidth: 380,
          viewBoxHeight: 220,
          nodes: [
            { id: "h1", x: 190, y: 34, label: "1", sub: "freq=1", highlight: "success" },
            { id: "h2", x: 105, y: 102, label: "2", sub: "freq=2", highlight: "warn" },
            { id: "h3", x: 275, y: 102, label: "3", sub: "freq=2", highlight: "warn" },
            { id: "h4", x: 55, y: 176, label: "4", sub: "freq=1" },
            { id: "h6", x: 155, y: 176, label: "6", sub: "freq=1", highlight: "accent" },
            { id: "h7", x: 235, y: 176, label: "7", sub: "freq=1" },
            { id: "h8", x: 325, y: 176, label: "8", sub: "freq=1" },
          ],
          edges: [
            { from: "h1", to: "h2", highlight: true },
            { from: "h1", to: "h3", highlight: true },
            { from: "h2", to: "h4" },
            { from: "h2", to: "h6" },
            { from: "h3", to: "h7" },
            { from: "h3", to: "h8" },
          ],
        },
        components: [
          {
            label: "Min-Heap of Distinct Keys",
            desc: "Root always holds the smallest candidate card (`1`, then `2`, then `6`).",
          },
          {
            label: "Frequency Hash Map",
            desc: "Tracks remaining copies per value (`2:2, 3:2`) and checks `start + offset` in O(1).",
          },
        ],
        walkthroughSteps: [
          "Count frequencies: `{1:1, 2:2, 3:2, 4:1, 6:1, 7:1, 8:1}` and push distinct keys into min-heap.",
          "Heap top is `1`: decrement `1, 2, 3`. Since `freq[1]` hits 0, pop `1`; `2` stays with `freq=1`.",
          "Heap top is `2`: decrement `2, 3, 4`. Lazy-pop `2, 3, 4` once their frequencies reach 0.",
          "Heap top is `6`: decrement `6, 7, 8`; heap empties cleanly and returns `true`.",
        ],
      },
      algorithm: {
        steps: [
          "If `hand.size() % groupSize != 0`, return `false`.",
          "Build a frequency map `freq` over `hand` and push each distinct key into a min-heap `minHeap`.",
          "While `minHeap` is non-empty, let `start = minHeap.top()`.",
          "If `freq[start] == 0`, pop `start` and continue; otherwise consume one group `[start, start + groupSize - 1]` by checking `freq[card] > 0` and decrementing `freq[card]` for each card in the range.",
          "If any required card is absent or has zero count, return `false`; if the loop finishes, return `true`.",
        ],
        pseudocode: `function isNStraightHand(hand, groupSize):
    if length(hand) % groupSize != 0: return false
    freq = frequencyMap(hand)
    minHeap = MinHeap(keys(freq))
    while minHeap not empty:
        start = minHeap.peek()
        if freq[start] == 0:
            minHeap.pop()
            continue
        for card from start to start + groupSize - 1:
            if freq[card] == 0: return false
            freq[card] -= 1
    return true`,
      },
      code: {
        cpp: `#include <functional>
#include <queue>
#include <unordered_map>
#include <vector>
using namespace std;

class Solution {
public:
    bool isNStraightHand(vector<int>& hand, int groupSize) {
        if (static_cast<int>(hand.size()) % groupSize != 0) return false;
        if (groupSize == 1) return true;

        unordered_map<int, int> freq;
        for (int card : hand) {
            ++freq[card];
        }

        priority_queue<int, vector<int>, greater<int>> minHeap;
        for (const auto& kv : freq) {
            minHeap.push(kv.first);
        }

        while (!minHeap.empty()) {
            int start = minHeap.top();
            if (freq[start] == 0) {
                minHeap.pop();
                continue;
            }
            for (int offset = 0; offset < groupSize; ++offset) {
                int card = start + offset;
                auto it = freq.find(card);
                if (it == freq.end() || it->second == 0) {
                    return false;
                }
                --it->second;
            }
        }
        return true;
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean isNStraightHand(int[] hand, int groupSize) {
        if (hand.length % groupSize != 0) return false;
        if (groupSize == 1) return true;

        Map<Integer, Integer> freq = new HashMap<>();
        for (int card : hand) {
            freq.put(card, freq.getOrDefault(card, 0) + 1);
        }

        PriorityQueue<Integer> minHeap = new PriorityQueue<>(freq.keySet());

        while (!minHeap.isEmpty()) {
            int start = minHeap.peek();
            if (freq.get(start) == 0) {
                minHeap.poll();
                continue;
            }
            for (int offset = 0; offset < groupSize; offset++) {
                int card = start + offset;
                int count = freq.getOrDefault(card, 0);
                if (count == 0) {
                    return false;
                }
                freq.put(card, count - 1);
            }
        }
        return true;
    }
}`,
        lineByLineNotes: [
          "Only distinct card values are inserted into `minHeap`, keeping heap height bounded by `log(uniqueCards)`.",
          "Lazy deletion (`if (freq[start] == 0) pop()`) avoids mid-heap removals while guaranteeing every key is popped once.",
        ],
        equivalenceNote:
          "Both implementations construct the exact same frequency map and distinct-key min-heap, consuming identical consecutive sequences.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation:
          "Building the frequency map takes `O(N)` average time; pushing/popping up to `U <= N` distinct keys takes `O(U log U)` and each card is decremented at most once (`O(N)` total across all `for` loops).",
        spaceExplanation:
          "The frequency map and min-heap each store at most `U <= N` distinct card values.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Sort + Greedy Linear Scan with Used Mask",
          optimized: "Min-Heap + Frequency Hash Map",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N log N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Simple array indexing; no hash-map overhead on tiny inputs.",
          optimized: "Jumps straight to consecutive card counts in O(1); handles heavy duplicates cleanly.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Degrades to quadratic time when many duplicate cards force repeated inner scans.",
          optimized: "Uses extra hash-map and heap memory per distinct key.",
        },
      ],
      preferableReason:
        "The Min-Heap + Frequency Map approach guarantees `O(N log N)` worst-case runtime even when `hand` has `10^4` cards with heavy duplicates.",
      tradeoffNote:
        "A `TreeMap` (`std::map`) can replace the heap+hash-map with identical `O(N log N)` asymptotic time, while an `O(N)` group-start decrement trick exists at the cost of extra bookkeeping.",
    },
    takeaways: {
      keyConcept:
        "The smallest remaining card in any valid partition must initiate a consecutive sequence of length `groupSize`.",
      algorithmicPattern: "Greedy Choice + Min-Heap with Frequency Map",
      commonMistakes: [
        "Forgetting to check `hand.length % groupSize != 0` up front, or failing to check `count == 0` for `start + offset`.",
        "Popping `start` unconditionally from the min-heap even when `freq[start] > 1`, which loses remaining copies of `start`.",
      ],
      edgeCases: [
        "`groupSize == 1`: always returns `true` for any non-empty array.",
        "Large sparse card values like `[0, 10^9]` with `groupSize = 2`: must iterate via existing map/heap keys, never by incrementing through empty integer gaps.",
      ],
      interviewTips: [
        "Explain why `hand[i] <= 10^9` prevents bucket/counting arrays and motivates a min-heap or ordered map over distinct values.",
        "Note that subtracting `freq[start]` at once (batching identical groups) can further reduce repeated hash lookups when frequencies are high.",
      ],
      relatedProblemIds: [
        "top-k-frequent-elements",
        "minimum-cost-to-connect-sticks",
        "maximum-sum-combination",
      ],
    },
  },
  {
    id: "design-twitter",
    sequenceNumber: 336,
    moduleOrder: 15,
    moduleSlug: "heaps",
    moduleTitle: "Heaps",
    topicId: "heaps--faqs",
    topicTitle: "FAQs",
    title: "Design Twitter",
    difficulty: "Core",
    topicTags: ["Heaps", "Hashing", "Linked List"],
    patternTags: ["Priority Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/design-twitter",
      leetcodeUrl: "https://leetcode.com/problems/design-twitter/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Design a simplified Twitter service supporting four operations: `postTweet(userId, tweetId)` to publish a new tweet, `getNewsFeed(userId)` to retrieve up to the 10 most recent tweet IDs posted by `userId` or users followed by `userId` (ordered newest to oldest), `follow(followerId, followeeId)`, and `unfollow(followerId, followeeId)`.",
      inputFormat:
        "Constructor `Twitter()` followed by a sequence of `postTweet(userId, tweetId)`, `getNewsFeed(userId)`, `follow(followerId, followeeId)`, and `unfollow(followerId, followeeId)` calls.",
      outputFormat:
        "Only `getNewsFeed(userId)` returns a list/vector of at most 10 integer tweet IDs sorted from most recent to least recent; all mutating methods return `void`.",
      constraints: [
        "1 <= Number of instructions <= 10^4",
        "0 <= tweetId <= 10^4 (all tweetId values are unique)",
        "1 <= userId, followerId, followeeId <= 500",
        "followerId != followeeId in follow/unfollow calls",
      ],
      examples: [
        {
          input:
            "[postTweet(1, 2), postTweet(2, 6), getNewsFeed(1), follow(1, 2), getNewsFeed(1), unfollow(1, 2), postTweet(1, 7), getNewsFeed(1)]",
          output: "[null, null, [2], null, [6, 2], null, null, [7, 2]]",
          explanation:
            "Initially user 1 sees only tweet 2. After following user 2, tweet 6 (newer) precedes tweet 2. After unfollowing user 2 and posting tweet 7, user 1 sees [7, 2].",
        },
        {
          input:
            "[follow(2, 1), follow(1, 2), postTweet(1, 6), getNewsFeed(1), getNewsFeed(2), unfollow(2, 1), getNewsFeed(2)]",
          output: "[null, null, null, [6], [6], null, []]",
          explanation:
            "User 2 sees user 1's tweet 6 while following user 1; once user 2 unfollows user 1, user 2's feed becomes empty.",
        },
      ],
      starterSignatureNote:
        "C++: `class Twitter` with `Twitter()`, `void postTweet(int, int)`, `vector<int> getNewsFeed(int)`, `void follow(int, int)`, `void unfollow(int, int)` | Java: `class Twitter` with `List<Integer> getNewsFeed(int)`.",
    },
    bruteForce: {
      label: "Global Chronological Tweet Log Scan",
      intuition: {
        thinking:
          "Since every tweet arrives in strict chronological order, appending tweets to one global timeline preserves recency automatically. To answer `getNewsFeed(userId)`, we do not need complex merging—we can simply walk backward from the latest tweet and pick the first 10 authored by an eligible user.",
        coreIdea:
          "Maintain a global list `timeline` of `(userId, tweetId)` pairs and a hash map `following[follower]` of sets. On `getNewsFeed(userId)`, scan `timeline` from back to front and collect up to 10 `tweetId`s whose author is either `userId` or in `following[userId]`.",
        whyItWorks:
          "Scanning `timeline` in reverse guarantees tweets are visited from newest to oldest, so the first 10 matching tweets form the exact news feed.",
      },
      visual: {
        title: "Reverse Global Timeline Scan for getNewsFeed(1)",
        caption: "Walk global tweet log from newest to oldest, filtering by author in {1} U following[1].",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "postTweet(1,2), postTweet(2,6), follow(1,2)",
              statusNote: "following[1]={2}",
              cells: [
                { label: "t=1: (u=1, id=2)", highlight: "accent" },
                { label: "t=2: (u=2, id=6)", highlight: "success" },
              ],
            },
            {
              stepTitle: "getNewsFeed(1) Reverse Scan",
              statusNote: "Matches u=2 then u=1 -> [6, 2]",
              cells: [
                { label: "Check (2,6): match!", highlight: "success" },
                { label: "Check (1,2): match!", highlight: "success" },
              ],
            },
            {
              stepTitle: "unfollow(1,2), postTweet(1,7), getNewsFeed(1)",
              statusNote: "following[1]={} -> [7, 2]",
              cells: [
                { label: "(1,7): match", highlight: "success" },
                { label: "(2,6): skip", highlight: "dim" },
                { label: "(1,2): match", highlight: "success" },
              ],
            },
          ],
        },
        components: [
          {
            label: "Global Timeline Vector",
            desc: "Appends every `(userId, tweetId)` pair in `O(1)` without per-user splitting.",
          },
          {
            label: "Follow Set Lookup",
            desc: "Checks `author == userId || following[userId].count(author)` in `O(1)` average time per tweet.",
          },
        ],
        walkthroughSteps: [
          "Append `(1, 2)` and `(2, 6)` to `timeline`; `getNewsFeed(1)` scans backward and emits `[2]`.",
          "After `follow(1, 2)`, backward scan accepts both `u=2` and `u=1`, yielding `[6, 2]`.",
          "After `unfollow(1, 2)` and `postTweet(1, 7)`, backward scan skips `(2, 6)` and returns `[7, 2]`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty global list `timeline` of `(userId, tweetId)` pairs and a map `following` from `userId` to a hash set of followees.",
          "On `postTweet(userId, tweetId)`: append `(userId, tweetId)` to `timeline`.",
          "On `follow(followerId, followeeId)`: if `followerId != followeeId`, insert `followeeId` into `following[followerId]`.",
          "On `unfollow(followerId, followeeId)`: erase `followeeId` from `following[followerId]` if present.",
          "On `getNewsFeed(userId)`: iterate `timeline` from the end toward index `0`; collect `tweetId` whenever `author == userId` or `following[userId]` contains `author`, stopping once `10` tweets are gathered.",
        ],
        pseudocode: `class Twitter:
    timeline = []
    following = HashMap<int, HashSet<int>>()

    postTweet(userId, tweetId):
        timeline.append((userId, tweetId))

    follow(followerId, followeeId):
        if followerId != followeeId:
            following[followerId].add(followeeId)

    unfollow(followerId, followeeId):
        following[followerId].remove(followeeId)

    getNewsFeed(userId):
        feed = []
        for i from len(timeline) - 1 down to 0:
            (author, tid) = timeline[i]
            if author == userId or author in following[userId]:
                feed.append(tid)
                if len(feed) == 10: break
        return feed`,
      },
      code: {
        cpp: `#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>
using namespace std;

class Twitter {
private:
    vector<pair<int, int>> timeline;
    unordered_map<int, unordered_set<int>> following;

public:
    Twitter() {}

    void postTweet(int userId, int tweetId) {
        timeline.emplace_back(userId, tweetId);
    }

    vector<int> getNewsFeed(int userId) {
        vector<int> feed;
        const auto it = following.find(userId);
        for (int i = static_cast<int>(timeline.size()) - 1; i >= 0 && feed.size() < 10; --i) {
            int author = timeline[i].first;
            if (author == userId || (it != following.end() && it->second.count(author))) {
                feed.push_back(timeline[i].second);
            }
        }
        return feed;
    }

    void follow(int followerId, int followeeId) {
        if (followerId != followeeId) {
            following[followerId].insert(followeeId);
        }
    }

    void unfollow(int followerId, int followeeId) {
        auto it = following.find(followerId);
        if (it != following.end()) {
            it->second.erase(followeeId);
        }
    }
};`,
        java: `import java.util.*;

class Twitter {
    private final List<int[]> timeline;
    private final Map<Integer, Set<Integer>> following;

    public Twitter() {
        this.timeline = new ArrayList<>();
        this.following = new HashMap<>();
    }

    public void postTweet(int userId, int tweetId) {
        timeline.add(new int[] { userId, tweetId });
    }

    public List<Integer> getNewsFeed(int userId) {
        List<Integer> feed = new ArrayList<>();
        Set<Integer> followees = following.get(userId);
        for (int i = timeline.size() - 1; i >= 0 && feed.size() < 10; i--) {
            int[] entry = timeline.get(i);
            int author = entry[0];
            if (author == userId || (followees != null && followees.contains(author))) {
                feed.add(entry[1]);
            }
        }
        return feed;
    }

    public void follow(int followerId, int followeeId) {
        if (followerId == followeeId) return;
        following.computeIfAbsent(followerId, k -> new HashSet<>()).add(followeeId);
    }

    public void unfollow(int followerId, int followeeId) {
        Set<Integer> followees = following.get(followerId);
        if (followees != null) {
            followees.remove(followeeId);
        }
    }
}`,
        lineByLineNotes: [
          "The `followerId != followeeId` check ensures a user never accidentally follows or duplicates themselves in `following`.",
          "Scanning `timeline` backward stops immediately once `feed.size() == 10`, avoiding unnecessary work when the latest tweets belong to followed accounts.",
        ],
        equivalenceNote:
          "Both C++ and Java append `(userId, tweetId)` pairs to a global list and filter up to 10 matching tweets in reverse order.",
      },
      complexity: {
        time: "O(1) post/follow/unfollow, O(T) getNewsFeed",
        space: "O(T + F)",
        timeExplanation:
          "In the worst case where `userId` follows nobody and posted none of the `T` total tweets, `getNewsFeed` scans all `T` tweets.",
        spaceExplanation:
          "Stores `T` tweet pairs in `timeline` plus `F` active follow relationships.",
      },
    },
    optimized: {
      label: "Per-User Tweet Lists with Max-Heap K-Way Merge",
      intuition: {
        thinking:
          "Scanning every tweet on the entire platform wastes time when a user only follows a handful of accounts. If each user maintains their own chronologically ordered tweet list with global timestamps, building a news feed becomes merging `K` sorted lists—the exact job for a max-heap.",
        coreIdea:
          "Maintain `userTweets[userId]` storing `(timestamp, tweetId)` in chronological order, plus `following[userId]`. For `getNewsFeed(userId)`, push the latest tweet `(time, tweetId, author, idx)` of `userId` and every followee into a max-heap, then pop the newest tweet up to 10 times and push `idx - 1` from that same author.",
        whyItWorks:
          "Each user's tweet vector is already sorted by increasing timestamp, so only the tail-most unconsumed tweet of each followed user can be the next newest overall. A max-heap extracts the top 10 in `O((K + 10) log K)` without touching tweets from unfollowed users.",
        bruteForceBottleneck:
          "Walking the global tweet log inspects tweets authored by thousands of unrelated users, costing `O(T)` per `getNewsFeed` call.",
        eliminatedWork:
          "Eliminates scanning unfollowed users' tweets and only inspects at most `10` tweets per feed beyond the single newest tweet per followed account.",
        techniqueUsed: "K-Way Merge with Max-Heap + Per-User Chronological Buckets",
        comparisonWithBruteForce:
          "Reduces `getNewsFeed` from `O(T)` total tweets to `O((F + 10) log(F + 1))` where `F` is `userId`'s followee count.",
      },
      visual: {
        title: "K-Way Max-Heap Merge on getNewsFeed(1)",
        caption: "Push newest tweet from user 1 and followees into a max-heap ordered by timestamp.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 200,
          nodes: [
            { id: "m1", x: 180, y: 38, label: "id=6 (t=2)", sub: "user 2, idx=0", highlight: "success" },
            { id: "m2", x: 100, y: 120, label: "id=2 (t=1)", sub: "user 1, idx=0", highlight: "accent" },
            { id: "m3", x: 260, y: 120, label: "feed=[6, 2]", sub: "top 10 extracted", highlight: "warn" },
          ],
          edges: [
            { from: "m1", to: "m2", highlight: true },
            { from: "m1", to: "m3", dashed: true },
          ],
        },
        components: [
          {
            label: "Per-User Tweet Vector",
            desc: "Stores `(timestamp, tweetId)` pairs in append order for `O(1)` reverse indexing.",
          },
          {
            label: "Max-Heap Frontier",
            desc: "Holds at most one active cursor `(time, tweetId, author, idx)` per followed account.",
          },
        ],
        walkthroughSteps: [
          "postTweet(1,2) gives user 1 `[(t=1, 2)]`; postTweet(2,6) gives user 2 `[(t=2, 6)]`.",
          "follow(1,2) adds 2 to `following[1]`. getNewsFeed(1) pushes user 1's `(t=1, 2)` and user 2's `(t=2, 6)`.",
          "Pop max `t=2 -> 6` (user 2 has no earlier tweet), then pop `t=1 -> 2`; returns `[6, 2]`.",
        ],
      },
      algorithm: {
        steps: [
          "Maintain a global `timer = 0`, `userTweets[userId]` list of `(time, tweetId)`, and `following[userId]` set.",
          "On `postTweet(userId, tweetId)`: increment `timer` and append `(timer, tweetId)` to `userTweets[userId]`.",
          "On `follow` / `unfollow`: update `following[followerId]` in `O(1)` average time (ignoring self-follow).",
          "On `getNewsFeed(userId)`: push the last element of `userTweets[userId]` and of each followee's list (if non-empty) into a max-heap keyed by `time`.",
          "Pop up to `10` entries from the max-heap; append each `tweetId` to `feed`, and if that author has an earlier index `idx - 1 >= 0`, push `(time, tweetId, author, idx - 1)`.",
        ],
        pseudocode: `class Twitter:
    timer = 0
    userTweets = HashMap<int, List<(time, tweetId)>>()
    following = HashMap<int, HashSet<int>>()

    postTweet(userId, tweetId):
        userTweets[userId].append((++timer, tweetId))

    getNewsFeed(userId):
        maxHeap = MaxHeap()
        if userTweets[userId] not empty:
            idx = len(userTweets[userId]) - 1
            maxHeap.push((userTweets[userId][idx], userId, idx))
        for f in following[userId]:
            if userTweets[f] not empty:
                idx = len(userTweets[f]) - 1
                maxHeap.push((userTweets[f][idx], f, idx))
        feed = []
        while maxHeap not empty and len(feed) < 10:
            (time, tid, author, idx) = maxHeap.pop()
            feed.append(tid)
            if idx > 0:
                maxHeap.push((userTweets[author][idx - 1], author, idx - 1))
        return feed`,
      },
      code: {
        cpp: `#include <queue>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>
using namespace std;

class Twitter {
private:
    struct HeapEntry {
        int time;
        int tweetId;
        int author;
        int idx;
        bool operator<(const HeapEntry& other) const {
            return time < other.time;
        }
    };

    int timer;
    unordered_map<int, vector<pair<int, int>>> userTweets;
    unordered_map<int, unordered_set<int>> following;

public:
    Twitter() : timer(0) {}

    void postTweet(int userId, int tweetId) {
        userTweets[userId].emplace_back(++timer, tweetId);
    }

    vector<int> getNewsFeed(int userId) {
        priority_queue<HeapEntry> pq;

        auto pushLatest = [&](int uid) {
            auto it = userTweets.find(uid);
            if (it != userTweets.end() && !it->second.empty()) {
                int idx = static_cast<int>(it->second.size()) - 1;
                pq.push({it->second[idx].first, it->second[idx].second, uid, idx});
            }
        };

        pushLatest(userId);
        auto fIt = following.find(userId);
        if (fIt != following.end()) {
            for (int followee : fIt->second) {
                pushLatest(followee);
            }
        }

        vector<int> feed;
        while (!pq.empty() && feed.size() < 10) {
            HeapEntry cur = pq.top();
            pq.pop();
            feed.push_back(cur.tweetId);
            if (cur.idx > 0) {
                const auto& list = userTweets[cur.author];
                int nextIdx = cur.idx - 1;
                pq.push({list[nextIdx].first, list[nextIdx].second, cur.author, nextIdx});
            }
        }
        return feed;
    }

    void follow(int followerId, int followeeId) {
        if (followerId != followeeId) {
            following[followerId].insert(followeeId);
        }
    }

    void unfollow(int followerId, int followeeId) {
        auto it = following.find(followerId);
        if (it != following.end()) {
            it->second.erase(followeeId);
        }
    }
};`,
        java: `import java.util.*;

class Twitter {
    private static class TweetNode {
        int time;
        int tweetId;
        int author;
        int idx;

        TweetNode(int time, int tweetId, int author, int idx) {
            this.time = time;
            this.tweetId = tweetId;
            this.author = author;
            this.idx = idx;
        }
    }

    private int timer;
    private final Map<Integer, List<int[]>> userTweets;
    private final Map<Integer, Set<Integer>> following;

    public Twitter() {
        this.timer = 0;
        this.userTweets = new HashMap<>();
        this.following = new HashMap<>();
    }

    public void postTweet(int userId, int tweetId) {
        userTweets.computeIfAbsent(userId, k -> new ArrayList<>())
                  .add(new int[] { ++timer, tweetId });
    }

    public List<Integer> getNewsFeed(int userId) {
        PriorityQueue<TweetNode> pq = new PriorityQueue<>((a, b) -> Integer.compare(b.time, a.time));

        List<int[]> selfList = userTweets.get(userId);
        if (selfList != null && !selfList.isEmpty()) {
            int idx = selfList.size() - 1;
            pq.offer(new TweetNode(selfList.get(idx)[0], selfList.get(idx)[1], userId, idx));
        }

        Set<Integer> followees = following.get(userId);
        if (followees != null) {
            for (int followee : followees) {
                List<int[]> list = userTweets.get(followee);
                if (list != null && !list.isEmpty()) {
                    int idx = list.size() - 1;
                    pq.offer(new TweetNode(list.get(idx)[0], list.get(idx)[1], followee, idx));
                }
            }
        }

        List<Integer> feed = new ArrayList<>();
        while (!pq.isEmpty() && feed.size() < 10) {
            TweetNode cur = pq.poll();
            feed.add(cur.tweetId);
            if (cur.idx > 0) {
                List<int[]> list = userTweets.get(cur.author);
                int nextIdx = cur.idx - 1;
                pq.offer(new TweetNode(list.get(nextIdx)[0], list.get(nextIdx)[1], cur.author, nextIdx));
            }
        }
        return feed;
    }

    public void follow(int followerId, int followeeId) {
        if (followerId == followeeId) return;
        following.computeIfAbsent(followerId, k -> new HashSet<>()).add(followeeId);
    }

    public void unfollow(int followerId, int followeeId) {
        Set<Integer> followees = following.get(followerId);
        if (followees != null) {
            followees.remove(followeeId);
        }
    }
}`,
        lineByLineNotes: [
          "Storing per-user tweets in a contiguous vector/list allows `O(1)` backward cursor movement via `idx - 1` without allocating linked-list pointers per tweet.",
          "Using `Integer.compare(b.time, a.time)` in Java avoids subtraction overflow and cleanly orders the max-heap by newest timestamp.",
        ],
        equivalenceNote:
          "Both implementations assign monotonic timestamps, maintain per-user tweet lists, and merge at most `F + 1` sorted tails with a max-heap.",
      },
      complexity: {
        time: "O(1) post/follow/unfollow, O((F + 10) log(F + 1)) getNewsFeed",
        space: "O(T + F)",
        timeExplanation:
          "`postTweet`, `follow`, and `unfollow` execute in `O(1)` amortized time; `getNewsFeed` pushes at most `F + 1` heads (where `F` is followee count) and performs at most `10` heap pop/push cycles.",
        spaceExplanation:
          "Stores `T` tweet entries across user lists and `F` follow edges, plus temporary heap space of `O(F)` during `getNewsFeed`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Global Timeline Reverse Scan",
          optimized: "Per-User Lists + Max-Heap K-Way Merge",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(T) per getNewsFeed",
          optimized: "O((F + 10) log(F + 1)) per getNewsFeed",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(T + F)",
          optimized: "O(T + F)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Extremely concise; fast if users follow nearly everyone.",
          optimized: "Scales independently of total platform tweet volume `T`.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Scans unrelated tweets across the entire platform.",
          optimized: "Requires heap merge setup even if a user follows many silent accounts.",
        },
      ],
      preferableReason:
        "In realistic social graphs, a user follows `F << T` accounts, making K-way max-heap merging dramatically faster than scanning all platform tweets.",
      tradeoffNote:
        "If `F` grows very large (millions of followees per user), production systems switch to push-based fanout-on-write caches for normal users and pull-based merge for celebrities.",
    },
    takeaways: {
      keyConcept:
        "Merging the newest 10 tweets across `F + 1` users is identical to a K-way merge over sorted streams using a max-heap.",
      algorithmicPattern: "K-Way Merge via Priority Queue + Hash Maps",
      commonMistakes: [
        "Inserting a user into their own `following` set and then accidentally allowing `unfollow(u, u)` to remove their own tweets.",
        "Pushing ALL tweets of every followee into the max-heap instead of only the newest unconsumed tweet per followee.",
      ],
      edgeCases: [
        "Calling `getNewsFeed` for a user who has never posted or followed anyone returns `[]`.",
        "Calling `unfollow` on someone not currently followed must be a safe no-op.",
      ],
      interviewTips: [
        "Explain the pull vs. push (fanout-on-read vs. fanout-on-write) system-design tradeoff after coding the K-way heap merge.",
        "Note that `postTweet` can cap per-user retained history at 10 tweets if tweets are never deleted and users only ever fetch top 10.",
      ],
      relatedProblemIds: [
        "find-median-from-data-stream",
        "top-k-frequent-elements",
        "maximum-sum-combination",
      ],
    },
  },
  {
    id: "minimum-cost-to-connect-sticks",
    sequenceNumber: 337,
    moduleOrder: 15,
    moduleSlug: "heaps",
    moduleTitle: "Heaps",
    topicId: "heaps--faqs",
    topicTitle: "FAQs",
    title: "Minimum Cost to Connect Sticks",
    difficulty: "Core",
    topicTags: ["Heaps", "Arrays"],
    patternTags: ["Priority Queue", "Greedy Choice"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/minimum-cost-to-connect-sticks",
      leetcodeUrl: "https://leetcode.com/problems/minimum-cost-to-connect-sticks/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/heaps-and-priority-queues/minimum-cost-to-connect-sticks",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "You are given an array/list `sticks` of positive integer lengths. Connecting any two sticks of lengths `a` and `b` produces a single stick of length `a + b` at a cost of `a + b`. Repeatedly connect sticks until only one remains, and return the minimum possible total cost.",
      inputFormat:
        "A vector/list `sticks` of positive integers.",
      outputFormat:
        "Return a single integer representing the minimum total cost to merge all sticks into one.",
      constraints: [
        "1 <= sticks.length <= 10^4",
        "1 <= sticks[i] <= 10^4",
      ],
      examples: [
        {
          input: "sticks = [2, 4, 3]",
          output: "14",
          explanation:
            "Connect 2 and 3 (cost 5) -> [5, 4]; connect 4 and 5 (cost 9) -> [9]. Total cost = 5 + 9 = 14.",
        },
        {
          input: "sticks = [1, 8, 3, 5]",
          output: "30",
          explanation:
            "Connect 1 and 3 (cost 4) -> [4, 8, 5]; connect 4 and 5 (cost 9) -> [9, 8]; connect 8 and 9 (cost 17). Total = 4 + 9 + 17 = 30.",
        },
      ],
      starterSignatureNote:
        "C++: `int connectSticks(vector<int>& sticks)` | Java: `public int connectSticks(List<Integer> sticks)`.",
    },
    bruteForce: {
      label: "Repeated Sorting to Extract Two Smallest Sticks",
      intuition: {
        thinking:
          "Sticks merged early get added to future merge costs repeatedly, so we should always combine the two shortest available sticks first. Without a heap, we can still enforce this greedy rule by re-sorting the remaining sticks before every merge.",
        coreIdea:
          "Copy `sticks` into a mutable list. While at least two sticks remain, sort the list in ascending order, remove the first two elements `a` and `b`, add `a + b` to `totalCost`, and insert `a + b` back.",
        whyItWorks:
          "By an exchange argument (identical to Huffman coding), placing the two shortest sticks deepest in the merge tree minimizes the weighted sum of lengths across all internal merge nodes.",
      },
      visual: {
        title: "Repeated Sort & Merge on [2, 4, 3]",
        caption: "Re-sorting at each step exposes the two shortest sticks before combining.",
        spec: {
          kind: "state-steps",
          steps: [
            {
              stepTitle: "Step 1: Sort [2, 4, 3]",
              statusNote: "Merge 2 + 3 = 5 (cost = 5)",
              cells: [
                { label: "2", highlight: "success" },
                { label: "3", highlight: "success" },
                { label: "4", highlight: "dim" },
              ],
            },
            {
              stepTitle: "Step 2: Sort [5, 4]",
              statusNote: "Merge 4 + 5 = 9 (cost = 5 + 9 = 14)",
              cells: [
                { label: "4", highlight: "accent" },
                { label: "5", highlight: "accent" },
              ],
            },
            {
              stepTitle: "Final: [9]",
              statusNote: "Total cost = 14",
              cells: [{ label: "9", highlight: "warn" }],
            },
          ],
        },
        components: [
          {
            label: "Full Sort per Merge",
            desc: "Re-sorts all remaining `k` sticks just to retrieve the smallest two.",
          },
          {
            label: "Cumulative Cost",
            desc: "Accumulates `a + b` at every merge until `size == 1`.",
          },
        ],
        walkthroughSteps: [
          "Sort `[2, 4, 3]` -> `[2, 3, 4]`; merge `2` and `3` for cost `5`, leaving `[4, 5]`.",
          "Sort `[5, 4]` -> `[4, 5]`; merge `4` and `5` for cost `9`, leaving `[9]`.",
          "Only one stick remains, so return `5 + 9 = 14`.",
        ],
      },
      algorithm: {
        steps: [
          "If `sticks.size() <= 1`, return `0`.",
          "Copy `sticks` into a mutable array `cur` and initialize `totalCost = 0`.",
          "While `cur.size() > 1`, sort `cur` ascending, take `merged = cur[0] + cur[1]`, add `merged` to `totalCost`, remove the first two elements, and append `merged`.",
          "Return `totalCost`.",
        ],
        pseudocode: `function connectSticks(sticks):
    if len(sticks) <= 1: return 0
    cur = copy(sticks)
    totalCost = 0
    while len(cur) > 1:
        sort(cur)
        merged = cur[0] + cur[1]
        totalCost += merged
        cur = cur[2:] + [merged]
    return totalCost`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class Solution {
public:
    int connectSticks(vector<int>& sticks) {
        if (sticks.size() <= 1) return 0;

        vector<int> cur = sticks;
        long long totalCost = 0;

        while (cur.size() > 1) {
            sort(cur.begin(), cur.end());
            int merged = cur[0] + cur[1];
            totalCost += merged;
            cur.erase(cur.begin(), cur.begin() + 2);
            cur.push_back(merged);
        }
        return static_cast<int>(totalCost);
    }
};`,
        java: `import java.util.*;

class Solution {
    public int connectSticks(List<Integer> sticks) {
        if (sticks.size() <= 1) return 0;

        List<Integer> cur = new ArrayList<>(sticks);
        long totalCost = 0;

        while (cur.size() > 1) {
            Collections.sort(cur);
            int merged = cur.get(0) + cur.get(1);
            totalCost += merged;
            cur.remove(0);
            cur.remove(0);
            cur.add(merged);
        }
        return (int) totalCost;
    }
}`,
        lineByLineNotes: [
          "Copying `sticks` prevents mutating the caller's vector or list.",
          "Accumulating in a 64-bit integer (`long long` / `long`) safely guards intermediate sums before casting to `int`.",
        ],
        equivalenceNote:
          "Both implementations sort the active list before every merge, remove the two smallest sticks, and append their sum.",
      },
      complexity: {
        time: "O(N^2 log N)",
        space: "O(N)",
        timeExplanation:
          "There are `N - 1` merges, and each step sorts up to `O(N)` remaining elements in `O(N log N)` time.",
        spaceExplanation:
          "Maintains a mutable copy of the `N` stick lengths.",
      },
    },
    optimized: {
      label: "Min-Heap Greedy Merge (Huffman Pattern)",
      intuition: {
        thinking:
          "At each step we only care about the two minimum sticks, not the full sorted order of all remaining sticks. Maintaining a min-heap keeps the smallest sticks at the root and re-inserts the newly combined stick in logarithmic time.",
        coreIdea:
          "Push all stick lengths into a min-heap. While `minHeap.size() > 1`, pop the two smallest sticks `a` and `b`, add `a + b` to `totalCost`, and push `a + b` back into the min-heap.",
        whyItWorks:
          "The min-heap invariant preserves the exact same optimal greedy choice sequence as full re-sorting—always combining the two lightest subtrees—while lowering each extract-and-insert cycle from `O(N log N)` to `O(log N)`.",
        bruteForceBottleneck:
          "Re-sorting the entire remaining array `N - 1` times wastes `O(N log N)` work just to extract two minima.",
        eliminatedWork:
          "Eliminates redundant comparisons among larger sticks by maintaining partial heap order across merges.",
        techniqueUsed: "Min-Heap / Greedy Optimal Merge Pattern",
        comparisonWithBruteForce:
          "Cuts total runtime from `O(N^2 log N)` down to `O(N log N)` with identical `O(N)` auxiliary space.",
      },
      visual: {
        title: "Huffman-Style Min-Heap Merge Tree on [2, 4, 3]",
        caption: "Optimal merge tree keeps the smallest inputs [2, 3] at depth 2 and [4] at depth 1.",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 200,
          nodes: [
            { id: "r9", x: 170, y: 34, label: "9", sub: "cost +9 = 14", highlight: "success" },
            { id: "r5", x: 100, y: 104, label: "5", sub: "cost +5 = 5", highlight: "warn" },
            { id: "r4", x: 240, y: 104, label: "4", sub: "leaf", highlight: "accent" },
            { id: "r2", x: 55, y: 170, label: "2", sub: "leaf" },
            { id: "r3", x: 145, y: 170, label: "3", sub: "leaf" },
          ],
          edges: [
            { from: "r9", to: "r5", highlight: true },
            { from: "r9", to: "r4" },
            { from: "r5", to: "r2", highlight: true },
            { from: "r5", to: "r3", highlight: true },
          ],
        },
        components: [
          {
            label: "Min-Heap Queue",
            desc: "Initialized with `[2, 3, 4]`, exposing the two smallest sticks in `O(log N)`.",
          },
          {
            label: "Internal Merge Nodes",
            desc: "Every internal node (`5` and `9`) contributes its value directly to `totalCost`.",
          },
        ],
        walkthroughSteps: [
          "Heapify `[2, 4, 3]` into min-heap `[2, 3, 4]`.",
          "Pop `2` and `3`, add `5` to `totalCost` (`5`), and push `5` -> heap becomes `[4, 5]`.",
          "Pop `4` and `5`, add `9` to `totalCost` (`14`), and push `9` -> heap has size 1; return `14`.",
        ],
      },
      algorithm: {
        steps: [
          "If `sticks.size() <= 1`, return `0`.",
          "Insert all elements of `sticks` into a min-heap `pq`.",
          "Initialize `totalCost = 0`.",
          "While `pq.size() > 1`, pop the two smallest values `first` and `second`, set `merged = first + second`, add `merged` to `totalCost`, and push `merged` back into `pq`.",
          "Return `totalCost`.",
        ],
        pseudocode: `function connectSticks(sticks):
    if len(sticks) <= 1: return 0
    pq = MinHeap(sticks)
    totalCost = 0
    while len(pq) > 1:
        a = pq.pop()
        b = pq.pop()
        merged = a + b
        totalCost += merged
        pq.push(merged)
    return totalCost`,
      },
      code: {
        cpp: `#include <functional>
#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    int connectSticks(vector<int>& sticks) {
        if (sticks.size() <= 1) return 0;

        priority_queue<int, vector<int>, greater<int>> pq(sticks.begin(), sticks.end());
        long long totalCost = 0;

        while (pq.size() > 1) {
            int first = pq.top();
            pq.pop();
            int second = pq.top();
            pq.pop();
            int merged = first + second;
            totalCost += merged;
            pq.push(merged);
        }
        return static_cast<int>(totalCost);
    }
};`,
        java: `import java.util.*;

class Solution {
    public int connectSticks(List<Integer> sticks) {
        if (sticks.size() <= 1) return 0;

        PriorityQueue<Integer> pq = new PriorityQueue<>(sticks);
        long totalCost = 0;

        while (pq.size() > 1) {
            int first = pq.poll();
            int second = pq.poll();
            int merged = first + second;
            totalCost += merged;
            pq.offer(merged);
        }
        return (int) totalCost;
    }
}`,
        lineByLineNotes: [
          "Constructing `priority_queue` / `PriorityQueue` directly from the input collection runs Floyd's linear-time `O(N)` heapify.",
          "Looping while `pq.size() > 1` guarantees two elements are always available to pop without underflow.",
        ],
        equivalenceNote:
          "Both implementations build a min-heap in `O(N)` and perform `N - 1` dual-pop and single-push merges.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation:
          "Heap construction takes `O(N)`, followed by `N - 1` iterations each doing two `O(log N)` pops and one `O(log N)` push.",
        spaceExplanation:
          "The min-heap holds at most `N` integers at any time.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Repeated Full Sort Before Each Merge",
          optimized: "Min-Heap (Optimal Merge Pattern)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2 log N)",
          optimized: "O(N log N)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Uses only basic array sorting without heap APIs.",
          optimized: "Optimal `O(N log N)` scaling; passes `N = 10^4` effortlessly.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out on large inputs due to `N - 1` full sorts.",
          optimized: "Requires `O(N)` heap storage.",
        },
      ],
      preferableReason:
        "The Min-Heap solution reduces the per-merge overhead from `O(N log N)` to `O(log N)`, cutting total time by a factor of `N`.",
      tradeoffNote:
        "If `sticks` is already sorted, a two-queue `O(N)` approach (one queue for originals, one for merged sticks) eliminates even the `log N` factor.",
    },
    takeaways: {
      keyConcept:
        "Always merging the two shortest sticks minimizes cumulative repeated additions—the exact same principle as Huffman coding.",
      algorithmicPattern: "Greedy Choice + Min-Heap",
      commonMistakes: [
        "Returning the final stick length (`sum(sticks)`) when `sticks.length == 1` instead of `0` (zero connections needed).",
        "Using a max-heap instead of a min-heap, which maximizes rather than minimizes the connection cost.",
      ],
      edgeCases: [
        "Single stick (`[5]`): returns `0` because no connection is required.",
        "All equal stick lengths (`[4, 4, 4, 4]`): merges pairwise `[4,4]->8`, `[4,4]->8`, `[8,8]->16` for total `32`.",
      ],
      interviewTips: [
        "Mention the Huffman-tree connection: each original stick of length `L_i` at merge depth `d_i` contributes `L_i * d_i` to the total cost.",
        "Highlight the `O(N)` two-queue optimization when the input array is given pre-sorted.",
      ],
      relatedProblemIds: [
        "hand-of-straights",
        "maximum-sum-combination",
        "top-k-frequent-elements",
      ],
    },
  },
  {
    id: "maximum-sum-combination",
    sequenceNumber: 338,
    moduleOrder: 15,
    moduleSlug: "heaps",
    moduleTitle: "Heaps",
    topicId: "heaps--faqs",
    topicTitle: "FAQs",
    title: "Maximum Sum Combination",
    difficulty: "Core",
    topicTags: ["Heaps", "Mathematics"],
    patternTags: ["Top K Elements", "Priority Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/maximum-sum-combination",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given two integer arrays `nums1` and `nums2` of equal length `n` and an integer `k`, return the `k` largest sums formed by picking one element from `nums1` and one element from `nums2`, ordered in non-increasing order.",
      inputFormat:
        "Two integer arrays `nums1` and `nums2` of length `n`, and an integer `k`.",
      outputFormat:
        "Return an integer array/vector of length `k` containing the `k` maximum valid pair sums in non-increasing order.",
      constraints: [
        "n == nums1.length == nums2.length",
        "1 <= n <= 10^5",
        "1 <= nums1[i], nums2[i] <= 10^4",
        "1 <= k <= n * n",
      ],
      examples: [
        {
          input: "nums1 = [7, 3], nums2 = [1, 6], k = 2",
          output: "[13, 9]",
          explanation:
            "All sums are 7+1=8, 7+6=13, 3+1=4, 3+6=9. The 2 largest sums are 13 and 9.",
        },
        {
          input: "nums1 = [3, 4, 5], nums2 = [2, 6, 3], k = 2",
          output: "[11, 10]",
          explanation:
            "The largest pair sums are 5 + 6 = 11 and 4 + 6 = 10.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> maxSumCombinations(vector<int>& nums1, vector<int>& nums2, int k)` | Java: `public int[] maxSumCombinations(int[] nums1, int[] nums2, int k)`.",
    },
    bruteForce: {
      label: "Enumerate All N^2 Pair Sums and Sort",
      intuition: {
        thinking:
          "Because every valid sum comes from choosing one index `i` in `nums1` and one index `j` in `nums2`, there are `n^2` possible sums. Generating all of them and sorting descending directly produces the top `k`.",
        coreIdea:
          "Compute `nums1[i] + nums2[j]` for every `(i, j)` pair into an array `allSums`, sort `allSums` in descending order, and return its first `k` elements.",
        whyItWorks:
          "Exhaustively materializing all `n^2` combinations guarantees no candidate sum is missed before taking the top `k`.",
      },
      visual: {
        title: "All Pair Sums for nums1=[7, 3], nums2=[1, 6]",
        caption: "Compute every (i, j) sum, sort descending, and slice the first k=2 entries.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "13 (7+6)", highlight: "success" },
            { index: "1", value: "9 (3+6)", highlight: "success" },
            { index: "2", value: "8 (7+1)", highlight: "dim" },
            { index: "3", value: "4 (3+1)", highlight: "dim" },
          ],
          bracket: { from: 0, to: 1, label: "Top k = 2 sums" },
        },
        components: [
          {
            label: "Cartesian Sum List",
            desc: "Stores all `n * n` sums (`13, 9, 8, 4`) before sorting.",
          },
          {
            label: "Top-K Prefix Slice",
            desc: "Copies the first `k` elements after descending sort.",
          },
        ],
        walkthroughSteps: [
          "Enumerate all 4 pairs: `7+1=8`, `7+6=13`, `3+1=4`, `3+6=9`.",
          "Sort `allSums` descending -> `[13, 9, 8, 4]`.",
          "Slice first `k = 2` sums to return `[13, 9]`.",
        ],
      },
      algorithm: {
        steps: [
          "Create an empty list `allSums`.",
          "For each `a` in `nums1` and each `b` in `nums2`, append `a + b` to `allSums`.",
          "Sort `allSums` in descending order.",
          "Return the first `k` elements of `allSums`.",
        ],
        pseudocode: `function maxSumCombinations(nums1, nums2, k):
    allSums = []
    for a in nums1:
        for b in nums2:
            allSums.append(a + b)
    sortDescending(allSums)
    return allSums[0 .. k - 1]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <functional>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> maxSumCombinations(vector<int>& nums1, vector<int>& nums2, int k) {
        vector<int> allSums;
        allSums.reserve(nums1.size() * nums2.size());
        for (int a : nums1) {
            for (int b : nums2) {
                allSums.push_back(a + b);
            }
        }
        sort(allSums.begin(), allSums.end(), greater<int>());
        allSums.resize(k);
        return allSums;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] maxSumCombinations(int[] nums1, int[] nums2, int k) {
        int n = nums1.length;
        int[] allSums = new int[n * n];
        int idx = 0;
        for (int a : nums1) {
            for (int b : nums2) {
                allSums[idx++] = a + b;
            }
        }
        Arrays.sort(allSums);

        int[] ans = new int[k];
        for (int i = 0; i < k; i++) {
            ans[i] = allSums[allSums.length - 1 - i];
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "In Java, `Arrays.sort(int[])` sorts ascending, so reading backward from `allSums.length - 1` yields the `k` largest sums without boxing `Integer` objects.",
          "In C++, `reserve(n * n)` avoids repeated vector reallocations during pair enumeration.",
        ],
        equivalenceNote:
          "Both implementations generate every `(i, j)` pair sum, sort all `n^2` values, and extract the largest `k`.",
      },
      complexity: {
        time: "O(N^2 log N)",
        space: "O(N^2)",
        timeExplanation:
          "Generating all `N^2` sums takes `O(N^2)` and sorting `N^2` numbers takes `O(N^2 log(N^2)) = O(N^2 log N)`.",
        spaceExplanation:
          "Stores all `N^2` pair sums simultaneously in memory.",
      },
    },
    optimized: {
      label: "Descending Sort + Max-Heap Best-First Search",
      intuition: {
        thinking:
          "Once both arrays are sorted descending, `nums1[0] + nums2[0]` is definitely the largest sum, and the next largest sum must come from stepping one index down in either array: `(1, 0)` or `(0, 1)`. We never need to inspect small pairs far down the grid.",
        coreIdea:
          "Sort copies of `nums1` and `nums2` in descending order. Push `(nums1[0] + nums2[0], 0, 0)` into a max-heap and mark `(0, 0)` visited. Pop `k` times: record `sum`, and push unvisited neighbors `(i + 1, j)` and `(i, j + 1)`.",
        whyItWorks:
          "By monotonicity of sorted arrays, `nums1[i] + nums2[j] >= nums1[i'] + nums2[j']` whenever `i <= i'` and `j <= j'`. Thus any valid pair `(i', j')` can only enter the top `k` after its predecessors `(i'-1, j')` and `(i', j'-1)` have been popped.",
        bruteForceBottleneck:
          "Enumerating and sorting all `N^2` sums fails for `N = 10^5` (`10^{10}` pairs) in both time and memory.",
        eliminatedWork:
          "Explores only `O(K)` candidate pairs along the max-heap frontier instead of all `N^2` combinations.",
        techniqueUsed: "Sorted Two-Array Frontier + Max-Heap with Visited Set",
        comparisonWithBruteForce:
          "Reduces runtime from `O(N^2 log N)` to `O(N log N + K log K)` and space from `O(N^2)` to `O(N + K)`.",
      },
      visual: {
        title: "Max-Heap Frontier on Sorted [7, 3] and [6, 1]",
        caption: "Start at (0,0)=7+6=13; pop 13 and expand (1,0)=3+6=9 and (0,1)=7+1=8.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 200,
          nodes: [
            { id: "p00", x: 180, y: 36, label: "13", sub: "(0,0): 7+6 [pop #1]", highlight: "success" },
            { id: "p10", x: 100, y: 124, label: "9", sub: "(1,0): 3+6 [pop #2]", highlight: "warn" },
            { id: "p01", x: 260, y: 124, label: "8", sub: "(0,1): 7+1 [in heap]", highlight: "accent" },
          ],
          edges: [
            { from: "p00", to: "p10", highlight: true },
            { from: "p00", to: "p01" },
          ],
        },
        components: [
          {
            label: "Max-Heap Frontier",
            desc: "Orders candidate `(sum, i, j)` tuples by `sum` descending.",
          },
          {
            label: "Visited Pair Set",
            desc: "Encodes `(i, j)` as `i * n + j` so shared children like `(1, 1)` are never pushed twice.",
          },
        ],
        walkthroughSteps: [
          "Sort `nums1` -> `[7, 3]` and `nums2` -> `[6, 1]`.",
          "Push `(13, 0, 0)` and mark `(0, 0)` visited.",
          "Pop `13` (#1), push `(9, 1, 0)` and `(8, 0, 1)`; next pop `9` (#2) -> return `[13, 9]`.",
        ],
      },
      algorithm: {
        steps: [
          "Sort local copies `a` of `nums1` and `b` of `nums2` in descending order.",
          "Initialize a max-heap `pq` storing `(sum, i, j)` and a `visited` hash set storing encoded index pairs `i * n + j`.",
          "Push `(a[0] + b[0], 0, 0)` into `pq` and insert `0` into `visited`.",
          "Repeat `k` times (while `pq` is non-empty): pop `(sum, i, j)`, append `sum` to `ans`, and push `(i + 1, j)` and `(i, j + 1)` if within bounds and not yet in `visited`.",
          "Return `ans`.",
        ],
        pseudocode: `function maxSumCombinations(nums1, nums2, k):
    a = sortDescending(copy(nums1))
    b = sortDescending(copy(nums2))
    n = len(a)
    pq = MaxHeap([(a[0] + b[0], 0, 0)])
    visited = {0}
    ans = []
    while len(ans) < k and pq not empty:
        (sum, i, j) = pq.pop()
        ans.append(sum)
        if i + 1 < n and (i + 1) * n + j not in visited:
            visited.add((i + 1) * n + j)
            pq.push((a[i + 1] + b[j], i + 1, j))
        if j + 1 < n and i * n + (j + 1) not in visited:
            visited.add(i * n + (j + 1))
            pq.push((a[i] + b[j + 1], i, j + 1))
    return ans`,
      },
      code: {
        cpp: `#include <algorithm>
#include <functional>
#include <queue>
#include <unordered_set>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> maxSumCombinations(vector<int>& nums1, vector<int>& nums2, int k) {
        int n = static_cast<int>(nums1.size());
        vector<int> a = nums1;
        vector<int> b = nums2;
        sort(a.begin(), a.end(), greater<int>());
        sort(b.begin(), b.end(), greater<int>());

        struct Node {
            int sum;
            int i;
            int j;
            bool operator<(const Node& other) const {
                return sum < other.sum;
            }
        };

        priority_queue<Node> pq;
        unordered_set<long long> visited;
        auto encode = [n](int r, int c) -> long long {
            return static_cast<long long>(r) * n + c;
        };

        pq.push({a[0] + b[0], 0, 0});
        visited.insert(encode(0, 0));

        vector<int> ans;
        ans.reserve(k);

        while (static_cast<int>(ans.size()) < k && !pq.empty()) {
            Node cur = pq.top();
            pq.pop();
            ans.push_back(cur.sum);

            if (cur.i + 1 < n) {
                long long key = encode(cur.i + 1, cur.j);
                if (!visited.count(key)) {
                    visited.insert(key);
                    pq.push({a[cur.i + 1] + b[cur.j], cur.i + 1, cur.j});
                }
            }
            if (cur.j + 1 < n) {
                long long key = encode(cur.i, cur.j + 1);
                if (!visited.count(key)) {
                    visited.insert(key);
                    pq.push({a[cur.i] + b[cur.j + 1], cur.i, cur.j + 1});
                }
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private static class Node {
        int sum;
        int i;
        int j;

        Node(int sum, int i, int j) {
            this.sum = sum;
            this.i = i;
            this.j = j;
        }
    }

    public int[] maxSumCombinations(int[] nums1, int[] nums2, int k) {
        int n = nums1.length;
        int[] a = nums1.clone();
        int[] b = nums2.clone();
        Arrays.sort(a);
        Arrays.sort(b);

        // Reverse both arrays so index 0 holds the largest element
        for (int l = 0, r = n - 1; l < r; l++, r--) {
            int t1 = a[l]; a[l] = a[r]; a[r] = t1;
            int t2 = b[l]; b[l] = b[r]; b[r] = t2;
        }

        PriorityQueue<Node> pq = new PriorityQueue<>((x, y) -> Integer.compare(y.sum, x.sum));
        Set<Long> visited = new HashSet<>();

        pq.offer(new Node(a[0] + b[0], 0, 0));
        visited.add(0L);

        int[] ans = new int[k];
        int idx = 0;
        while (idx < k && !pq.isEmpty()) {
            Node cur = pq.poll();
            ans[idx++] = cur.sum;

            if (cur.i + 1 < n) {
                long key = (long) (cur.i + 1) * n + cur.j;
                if (visited.add(key)) {
                    pq.offer(new Node(a[cur.i + 1] + b[cur.j], cur.i + 1, cur.j));
                }
            }
            if (cur.j + 1 < n) {
                long key = (long) cur.i * n + (cur.j + 1);
                if (visited.add(key)) {
                    pq.offer(new Node(a[cur.i] + b[cur.j + 1], cur.i, cur.j + 1));
                }
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Encoding `(i, j)` into a 64-bit integer `(long long)i * n + j` prevents integer overflow when `n = 10^5` (`n^2 = 10^{10}`).",
          "Sorting local copies preserves the caller's original arrays while enabling descending indexing from `0`.",
        ],
        equivalenceNote:
          "Both implementations sort descending, expand `(i+1, j)` and `(i, j+1)` in best-first order via a max-heap, and deduplicate with a 64-bit pair key.",
      },
      complexity: {
        time: "O(N log N + K log K)",
        space: "O(N + K)",
        timeExplanation:
          "Sorting both arrays takes `O(N log N)`. Each of the `K` pops pushes at most `2` new pairs, keeping heap size `<= K + 1`, so heap operations cost `O(K log K)`.",
        spaceExplanation:
          "Stores sorted array copies of size `N`, plus at most `2K` entries across the heap and `visited` set.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Materialize and Sort All N^2 Pair Sums",
          optimized: "Descending Sort + Max-Heap Frontier",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N^2 log N)",
          optimized: "O(N log N + K log K)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N^2)",
          optimized: "O(N + K)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Trivial nested loop; no visited-pair bookkeeping needed.",
          optimized: "Avoids generating `N^2` sums; works smoothly for `N = 10^5`.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Blows up memory and time even for `N = 10^4`.",
          optimized: "Requires careful deduplication of `(i, j)` pairs.",
        },
      ],
      preferableReason:
        "Sorting + Max-Heap Best-First Search computes the exact top `k` sums in `O(N log N + K log K)` without materializing `O(N^2)` pairs.",
      tradeoffNote:
        "When `k` approaches `n^2`, both approaches examine `Theta(n^2)` pairs; in practice `k <= n` or `k << n^2`, where the heap frontier wins overwhelmingly.",
    },
    takeaways: {
      keyConcept:
        "Sorting both arrays turns the `N x N` sum matrix into a monotonically non-increasing Young tableau searchable via a max-heap.",
      algorithmicPattern: "Best-First Search on Sorted Pair Grid (Max-Heap + Visited)",
      commonMistakes: [
        "Forgetting the `visited` set: `(i+1, j)` from `(i, j)` and `(i, j+1)` from `(i, j)` both push `(i+1, j+1)`, producing duplicate sums.",
        "Encoding `(i, j)` as `int` (`i * n + j`), which overflows 32-bit signed integers when `n = 10^5`.",
      ],
      edgeCases: [
        "Duplicate elements (`nums1 = [2, 2], nums2 = [5, 5], k = 2`): must return `[7, 7]`, deduplicating by index pair `(i, j)` rather than by value.",
        "`k = n * n`: all `n^2` distinct index pairs are popped cleanly in non-increasing order.",
      ],
      interviewTips: [
        "Note that this is identical to 'Find K Pairs with Smallest Sums' (LeetCode 373) inverted for maximum sums.",
        "Mention that you can also avoid `visited` altogether by seeding `(0, j)` for `j = 0 .. min(n, k) - 1` and only advancing `(i + 1, j)`.",
      ],
      relatedProblemIds: [
        "top-k-frequent-elements",
        "hand-of-straights",
        "find-median-from-data-stream",
      ],
    },
  },
  {
    id: "find-median-from-data-stream",
    sequenceNumber: 339,
    moduleOrder: 15,
    moduleSlug: "heaps",
    moduleTitle: "Heaps",
    topicId: "heaps--faqs",
    topicTitle: "FAQs",
    title: "Find Median from Data Stream",
    difficulty: "Pro",
    topicTags: ["Heaps"],
    patternTags: ["Two Heaps", "Priority Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/find-median-from-data-stream",
      leetcodeUrl: "https://leetcode.com/problems/find-median-from-data-stream/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/heaps-and-priority-queues/find-median-data-stream",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Design a `MedianFinder` data structure that ingests integers one at a time via `addNum(int num)` and returns the median of all integers seen so far via `findMedian()`. If the count of elements is odd, return the middle element; if even, return the average of the two middle elements.",
      inputFormat:
        "Constructor `MedianFinder()` followed by a sequence of `addNum(num)` and `findMedian()` calls.",
      outputFormat:
        "`addNum(num)` returns nothing; `findMedian()` returns a `double` representing the current median (accurate within `10^-5`).",
      constraints: [
        "1 <= Number of instructions <= 10^4",
        "-10^4 <= num <= 10^4",
        "At least one element has been added before every findMedian() call",
      ],
      examples: [
        {
          input: "[MedianFinder(), addNum(1), addNum(2), addNum(3), findMedian()]",
          output: "[null, null, null, null, 2.0]",
          explanation:
            "After adding 1, 2, and 3, the sorted stream is [1, 2, 3], whose median is 2.0.",
        },
        {
          input: "[MedianFinder(), addNum(1), addNum(6), findMedian(), addNum(3), findMedian()]",
          output: "[null, null, null, 3.5, null, 3.0]",
          explanation:
            "Median of [1, 6] is (1 + 6) / 2 = 3.5; after adding 3, the sorted stream is [1, 3, 6] with median 3.0.",
        },
      ],
      starterSignatureNote:
        "C++: `class MedianFinder` (`MedianFinder()`, `void addNum(int)`, `double findMedian()`) | Java: `class MedianFinder` with the same public API.",
    },
    bruteForce: {
      label: "Sorted Array Insertion Shift",
      intuition: {
        thinking:
          "The median is simply index `n / 2` (or average of `n / 2 - 1` and `n / 2`) in a sorted array. If we keep a dynamic array sorted on every `addNum` via binary search and element shifting, `findMedian` is an instant `O(1)` array lookup.",
        coreIdea:
          "Maintain a sorted dynamic array `nums`. In `addNum(num)`, find the insertion index with binary search and shift larger elements right by one. In `findMedian()`, read the single middle element or average the middle pair.",
        whyItWorks:
          "Maintaining sorted order as an invariant after every `addNum` guarantees the middle index(es) always hold the exact median elements.",
      },
      visual: {
        title: "Sorted Insertion Stream on [1, 2, 3]",
        caption: "Each addNum inserts into sorted position; findMedian reads the middle index.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "1", highlight: "dim" },
            { index: "1", value: "2", highlight: "success" },
            { index: "2", value: "3", highlight: "dim" },
          ],
          pointers: [{ label: "median (n/2)", cellIndex: 1, color: "success" }],
        },
        components: [
          {
            label: "Sorted Buffer",
            desc: "Keeps all seen integers sorted in ascending order after every `addNum`.",
          },
          {
            label: "Middle Pointer",
            desc: "Reads `nums[n/2]` for odd `n`, or `(nums[n/2 - 1] + nums[n/2]) / 2.0` for even `n`.",
          },
        ],
        walkthroughSteps: [
          "`addNum(1)` -> `[1]`; `addNum(2)` -> `[1, 2]`; `addNum(3)` -> `[1, 2, 3]`.",
          "`findMedian()` sees `n = 3` (odd) and returns `nums[1] = 2.0` in `O(1)`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize an empty dynamic array `nums`.",
          "On `addNum(num)`: binary search for the first position `pos` with `nums[pos] >= num`, and insert `num` at `pos` (shifting elements right).",
          "On `findMedian()`: let `n = nums.size()`. If `n` is odd, return `(double) nums[n / 2]`; if `n` is even, return `(nums[n / 2 - 1] + nums[n / 2]) / 2.0`.",
        ],
        pseudocode: `class MedianFinder:
    nums = []

    addNum(num):
        pos = lowerBound(nums, num)
        nums.insert(pos, num)

    findMedian():
        n = len(nums)
        if n % 2 == 1: return float(nums[n / 2])
        return (nums[n / 2 - 1] + nums[n / 2]) / 2.0`,
      },
      code: {
        cpp: `#include <algorithm>
#include <vector>
using namespace std;

class MedianFinder {
private:
    vector<int> nums;

public:
    MedianFinder() {}

    void addNum(int num) {
        auto it = lower_bound(nums.begin(), nums.end(), num);
        nums.insert(it, num);
    }

    double findMedian() {
        int n = static_cast<int>(nums.size());
        if (n % 2 == 1) {
            return static_cast<double>(nums[n / 2]);
        }
        return (static_cast<double>(nums[n / 2 - 1]) + nums[n / 2]) / 2.0;
    }
};`,
        java: `import java.util.*;

class MedianFinder {
    private final List<Integer> nums;

    public MedianFinder() {
        this.nums = new ArrayList<>();
    }

    public void addNum(int num) {
        int pos = Collections.binarySearch(nums, num);
        if (pos < 0) {
            pos = -pos - 1;
        }
        nums.add(pos, num);
    }

    public double findMedian() {
        int n = nums.size();
        if (n % 2 == 1) {
            return (double) nums.get(n / 2);
        }
        return (nums.get(n / 2 - 1) + nums.get(n / 2)) / 2.0;
    }
}`,
        lineByLineNotes: [
          "Java's `Collections.binarySearch` returns `-(insertionPoint) - 1` on a miss, so `-pos - 1` yields the exact sorted insertion index.",
          "In `findMedian()`, dividing by `2.0` enforces floating-point division for even-length streams.",
        ],
        equivalenceNote:
          "Both implementations maintain a sorted list using binary search insertion and compute the exact middle element or average in `O(1)`.",
      },
      complexity: {
        time: "O(N) addNum, O(1) findMedian",
        space: "O(N)",
        timeExplanation:
          "Binary search takes `O(log N)`, but inserting into the middle of a contiguous array shifts up to `O(N)` elements (`O(N^2)` across `N` additions).",
        spaceExplanation:
          "Stores all `N` elements added so far in a single dynamic array.",
      },
    },
    optimized: {
      label: "Two Balanced Heaps (Max-Heap + Min-Heap)",
      intuition: {
        thinking:
          "To compute the median, we do not need the entire stream sorted—we only need quick access to the largest element of the lower half and the smallest element of the upper half. Two opposite-order heaps give us those exact boundary elements at their roots.",
        coreIdea:
          "Maintain `low` (a max-heap holding the smaller half) and `high` (a min-heap holding the larger half), keeping `low.size() == high.size()` or `low.size() == high.size() + 1`. On `addNum(num)`, push `num` to `low`, move `low.top()` to `high`, and if `high.size() > low.size()`, move `high.top()` back to `low`.",
        whyItWorks:
          "Routing every incoming number through `low` then `high` guarantees `max(low) <= min(high)`, and the size rebalance guarantees the two heaps differ in size by at most 1—so the median is always determined by `low.top()` and `high.top()`.",
        bruteForceBottleneck:
          "Shifting `O(N)` elements on every `addNum` insertion costs `O(N^2)` total time over a stream of `N` numbers.",
        eliminatedWork:
          "Replaces full array shifts with `O(log N)` heap sift operations while keeping `findMedian()` at strict `O(1)`.",
        techniqueUsed: "Two Heaps (Dual Priority Queues)",
        comparisonWithBruteForce:
          "Speeds up `addNum` from `O(N)` to `O(log N)` while keeping `findMedian` `O(1)` and total space `O(N)`.",
      },
      visual: {
        title: "Two-Heap Partition on [1, 2, 3]",
        caption: "Lower-half Max-Heap holds [2, 1] and upper-half Min-Heap holds [3]; median is low.top() = 2.",
        spec: {
          kind: "tree",
          viewBoxWidth: 360,
          viewBoxHeight: 200,
          nodes: [
            { id: "lo2", x: 100, y: 40, label: "low max: 2", sub: "median root", highlight: "success" },
            { id: "lo1", x: 60, y: 125, label: "1", sub: "lower half" },
            { id: "hi3", x: 260, y: 40, label: "high min: 3", sub: "upper half", highlight: "accent" },
          ],
          edges: [
            { from: "lo2", to: "lo1", highlight: true },
            { from: "lo2", to: "hi3", label: "<=", dashed: true },
          ],
        },
        components: [
          {
            label: "Lower Max-Heap (low)",
            desc: "Holds `ceil(N / 2)` smallest numbers with their maximum (`2`) at the root.",
          },
          {
            label: "Upper Min-Heap (high)",
            desc: "Holds `floor(N / 2)` largest numbers with their minimum (`3`) at the root.",
          },
        ],
        walkthroughSteps: [
          "`addNum(1)`: push `1` to `low`, move `1` to `high`, rebalance -> `low=[1], high=[]`.",
          "`addNum(2)`: push `2` to `low`, move `2` to `high` -> `low=[1], high=[2]` (balanced).",
          "`addNum(3)`: push `3` to `low`, move `3` to `high`, rebalance `2` back -> `low=[2,1], high=[3]`.",
          "`findMedian()`: `low.size() > high.size()`, so return `low.top() = 2.0`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `low` as a max-heap and `high` as a min-heap.",
          "On `addNum(num)`: push `num` into `low`, pop `low.top()` and push it into `high`.",
          "If `high.size() > low.size()`, pop `high.top()` and push it back into `low`.",
          "On `findMedian()`: if `low.size() > high.size()`, return `(double) low.top()`; otherwise return `(low.top() + high.top()) / 2.0`.",
        ],
        pseudocode: `class MedianFinder:
    low = MaxHeap()
    high = MinHeap()

    addNum(num):
        low.push(num)
        high.push(low.pop())
        if len(high) > len(low):
            low.push(high.pop())

    findMedian():
        if len(low) > len(high):
            return float(low.peek())
        return (low.peek() + high.peek()) / 2.0`,
      },
      code: {
        cpp: `#include <functional>
#include <queue>
#include <vector>
using namespace std;

class MedianFinder {
private:
    priority_queue<int> low; // Max-heap for smaller half
    priority_queue<int, vector<int>, greater<int>> high; // Min-heap for larger half

public:
    MedianFinder() {}

    void addNum(int num) {
        low.push(num);
        high.push(low.top());
        low.pop();

        if (high.size() > low.size()) {
            low.push(high.top());
            high.pop();
        }
    }

    double findMedian() {
        if (low.size() > high.size()) {
            return static_cast<double>(low.top());
        }
        return (static_cast<double>(low.top()) + high.top()) / 2.0;
    }
};`,
        java: `import java.util.*;

class MedianFinder {
    private final PriorityQueue<Integer> low;  // Max-heap for smaller half
    private final PriorityQueue<Integer> high; // Min-heap for larger half

    public MedianFinder() {
        this.low = new PriorityQueue<>(Collections.reverseOrder());
        this.high = new PriorityQueue<>();
    }

    public void addNum(int num) {
        low.offer(num);
        high.offer(low.poll());
        if (high.size() > low.size()) {
            low.offer(high.poll());
        }
    }

    public double findMedian() {
        if (low.size() > high.size()) {
            return (double) low.peek();
        }
        return (low.peek() + high.peek()) / 2.0;
    }
}`,
        lineByLineNotes: [
          "The three-step `low -> high -> (if needed) low` routing removes error-prone branching on whether `num < low.top()`.",
          "Using `Collections.reverseOrder()` (or `(a, b) -> Integer.compare(b, a)`) safely avoids integer subtraction overflow on negative inputs like `-10^4` vs `10^4`.",
        ],
        equivalenceNote:
          "Both implementations enforce `0 <= low.size() - high.size() <= 1` and `low.top() <= high.top()` across every insertion.",
      },
      complexity: {
        time: "O(log N) addNum, O(1) findMedian",
        space: "O(N)",
        timeExplanation:
          "Each `addNum` performs at most 3 heap pushes and 2 heap pops on heaps of size `<= N/2 + 1`.",
        spaceExplanation:
          "All `N` elements are partitioned cleanly across `low` and `high` without duplication.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Binary Search + Array Shift",
          optimized: "Two Balanced Heaps (Max-Heap + Min-Heap)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N) addNum, O(1) findMedian",
          optimized: "O(log N) addNum, O(1) findMedian",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Contiguous memory; tiny cache footprint on small streams.",
          optimized: "True `O(log N)` streaming ingestion without array shifts.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic `O(N^2)` cumulative cost across `N` additions.",
          optimized: "Does not directly support arbitrary index queries like 90th percentile without a size-augmented tree.",
        },
      ],
      preferableReason:
        "Two Balanced Heaps achieve optimal `O(log N)` insertion and `O(1)` median lookup for unbounded data streams.",
      tradeoffNote:
        "If values are strictly bounded in `[0, 100]`, a frequency array of size 101 gives `O(1)` `addNum` and `O(1)` `findMedian`.",
    },
    takeaways: {
      keyConcept:
        "Splitting a stream into a lower-half max-heap and an upper-half min-heap exposes the middle element(s) at the two heap roots in `O(1)`.",
      algorithmicPattern: "Two Heaps (Dynamic Median Maintenance)",
      commonMistakes: [
        "Inserting directly into `low` without bouncing through `high`, which breaks `max(low) <= min(high)`.",
        "Using `(a, b) -> b - a` in Java PriorityQueue, which risks signed overflow when inputs span `INT_MIN` to `INT_MAX`.",
      ],
      edgeCases: [
        "Single element stream (`[1]`): `low` has 1 item and `high` is empty, so `findMedian` must check `low.size() > high.size()` before peeking `high`.",
        "Negative integers and duplicates (`[-5, -5, 10]`): both heaps handle negatives and repeated values identically.",
      ],
      interviewTips: [
        "Explain the follow-up: for integers in `[0, 100]`, use a 101-bucket count array; if 99% of integers are in `[0, 100]`, combine the count array with sparse outlier maps.",
        "Walk through the invariant `low.size() == high.size()` or `low.size() == high.size() + 1` clearly before writing code.",
      ],
      relatedProblemIds: [
        "design-twitter",
        "maximum-sum-combination",
        "top-k-frequent-elements",
      ],
    },
  },
  {
    id: "top-k-frequent-elements",
    sequenceNumber: 340,
    moduleOrder: 15,
    moduleSlug: "heaps",
    moduleTitle: "Heaps",
    topicId: "heaps--faqs",
    topicTitle: "FAQs",
    title: "Top K Frequent Elements",
    difficulty: "Core",
    topicTags: ["Heaps", "Hashing", "Arrays"],
    patternTags: ["Top K Elements", "Frequency Counting", "Priority Queue"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/top-k-frequent-elements",
      leetcodeUrl: "https://leetcode.com/problems/top-k-frequent-elements/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/heaps-and-priority-queues/top-k-frequent-elements",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an integer array `nums` and an integer `k`, return the `k` most frequent elements in `nums` in any order. Aim for a time complexity strictly better than `O(n log n)`.",
      inputFormat:
        "An integer array `nums` and an integer `k` (`1 <= k <= distinct elements`).",
      outputFormat:
        "Return a list/array of the `k` distinct elements having the highest frequencies.",
      constraints: [
        "1 <= nums.length <= 10^5",
        "-10^4 <= nums[i] <= 10^4",
        "1 <= k <= number of distinct elements in nums",
        "The answer is guaranteed to be unique",
      ],
      examples: [
        {
          input: "nums = [1, 1, 1, 2, 2, 3], k = 2",
          output: "[1, 2]",
          explanation:
            "Element 1 occurs 3 times, 2 occurs 2 times, and 3 occurs once; the top 2 are 1 and 2.",
        },
        {
          input: "nums = [4, 4, 6, 6, 7], k = 2",
          output: "[4, 6]",
          explanation:
            "4 and 6 each occur twice while 7 occurs once.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> topKFrequent(const vector<int>& nums, int k)` | Java: `public int[] topKFrequent(int[] nums, int k)`.",
    },
    bruteForce: {
      label: "Frequency Map with Full Sort",
      intuition: {
        thinking:
          "First we need to know how many times each distinct value appears. Once we have `(freq, value)` pairs in a list, sorting all pairs by frequency descending immediately puts the top `k` elements at the front.",
        coreIdea:
          "Count occurrences in a hash map `freq`, copy all `(count, val)` pairs into a list, sort the list in descending order of `count`, and collect the first `k` values.",
        whyItWorks:
          "Sorting orders every distinct key globally by frequency, so the prefix of length `k` is guaranteed to contain the `k` most frequent elements.",
      },
      visual: {
        title: "Frequency Table Sorted Descending on [1, 1, 1, 2, 2, 3]",
        caption: "Count frequencies, sort all U distinct pairs, and take the first k = 2 keys.",
        spec: {
          kind: "memory-array",
          cells: [
            { index: "0", value: "val=1 (f=3)", highlight: "success" },
            { index: "1", value: "val=2 (f=2)", highlight: "success" },
            { index: "2", value: "val=3 (f=1)", highlight: "dim" },
          ],
          bracket: { from: 0, to: 1, label: "Top k = 2" },
        },
        components: [
          {
            label: "Frequency Hash Map",
            desc: "Aggregates `{1: 3, 2: 2, 3: 1}` in a single `O(N)` pass.",
          },
          {
            label: "Full Pair Sort",
            desc: "Sorts all `U` distinct entries even though only the top `k` are needed.",
          },
        ],
        walkthroughSteps: [
          "Count frequencies: `1 -> 3`, `2 -> 2`, `3 -> 1`.",
          "Sort pairs descending: `[(3, 1), (2, 2), (1, 3)]`.",
          "Return the first `k = 2` keys: `[1, 2]`.",
        ],
      },
      algorithm: {
        steps: [
          "Build a hash map `freq` counting occurrences of every integer in `nums`.",
          "Copy `(freq[x], x)` pairs into an array `pairs`.",
          "Sort `pairs` in descending order of frequency.",
          "Extract and return the first `k` values from `pairs`.",
        ],
        pseudocode: `function topKFrequent(nums, k):
    freq = frequencyMap(nums)
    pairs = [(count, val) for val, count in freq]
    sortDescendingByCount(pairs)
    return [val for (_, val) in pairs[0 .. k - 1]]`,
      },
      code: {
        cpp: `#include <algorithm>
#include <unordered_map>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> topKFrequent(const vector<int>& nums, int k) {
        unordered_map<int, int> freq;
        for (int x : nums) {
            ++freq[x];
        }

        vector<pair<int, int>> pairs;
        pairs.reserve(freq.size());
        for (const auto& kv : freq) {
            pairs.emplace_back(kv.second, kv.first);
        }

        sort(pairs.begin(), pairs.end(), [](const auto& a, const auto& b) {
            return a.first > b.first;
        });

        vector<int> ans;
        ans.reserve(k);
        for (int i = 0; i < k; ++i) {
            ans.push_back(pairs[i].second);
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> freq = new HashMap<>();
        for (int x : nums) {
            freq.put(x, freq.getOrDefault(x, 0) + 1);
        }

        List<int[]> pairs = new ArrayList<>(freq.size());
        for (Map.Entry<Integer, Integer> entry : freq.entrySet()) {
            pairs.add(new int[] { entry.getValue(), entry.getKey() });
        }

        pairs.sort((a, b) -> Integer.compare(b[0], a[0]));

        int[] ans = new int[k];
        for (int i = 0; i < k; i++) {
            ans[i] = pairs.get(i)[1];
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Storing `(frequency, value)` pairs keeps sorting independent of negative values in `nums`.",
          "Sorting takes `O(U log U)` where `U` can equal `N` when all elements are distinct, violating the `better than O(N log N)` requirement.",
        ],
        equivalenceNote:
          "Both implementations count frequencies into a hash map, sort all distinct pairs descending, and output the first `k` keys.",
      },
      complexity: {
        time: "O(N log N)",
        space: "O(N)",
        timeExplanation:
          "Counting takes `O(N)` average time, while sorting `U <= N` distinct entries takes `O(U log U)` = `O(N log N)` in the worst case.",
        spaceExplanation:
          "Stores at most `N` entries in both the frequency map and the pair list.",
      },
    },
    optimized: {
      label: "Frequency Buckets + Min-Heap of Size K",
      intuition: {
        thinking:
          "Why sort all `U` distinct keys when we only want the top `k`, and even better, every frequency is an integer in `[1, N]`? Using a min-heap capped at size `k` runs in `O(N log k)`, and indexing into frequency buckets `[1..N]` runs in strict linear `O(N)` time regardless of `k`.",
        coreIdea:
          "Count frequencies in a hash map `freq`, then maintain a min-heap of `(count, value)` capped at size `k`: push each distinct pair and pop whenever `minHeap.size() > k`. At the end, the `k` elements remaining in the min-heap are the top `k` frequent elements.",
        whyItWorks:
          "Whenever the heap holds `k + 1` elements, popping the minimum-frequency pair guarantees we never discard any element belonging to the top `k`.",
        bruteForceBottleneck:
          "Full sorting orders all `U` distinct elements (`O(U log U)`), even elements ranked far below `k`.",
        eliminatedWork:
          "Avoids maintaining relative order among the `U - k` discarded elements, capping heap height at `log k`.",
        techniqueUsed: "Size-K Min-Heap + Frequency Hash Map",
        comparisonWithBruteForce:
          "Improves sorting from `O(N log N)` to `O(N log k)` (and `O(N)` when paired with bucket sort).",
      },
      visual: {
        title: "Size-K Min-Heap (k = 2) on [1, 1, 1, 2, 2, 3]",
        caption: "Evicting the smallest frequency whenever heap size exceeds k = 2 leaves [2, 1].",
        spec: {
          kind: "tree",
          viewBoxWidth: 340,
          viewBoxHeight: 190,
          nodes: [
            { id: "k2", x: 170, y: 40, label: "val=2 (f=2)", sub: "min root (kept)", highlight: "success" },
            { id: "k1", x: 95, y: 128, label: "val=1 (f=3)", sub: "kept", highlight: "success" },
            { id: "k3", x: 245, y: 128, label: "val=3 (f=1)", sub: "evicted!", highlight: "warn" },
          ],
          edges: [
            { from: "k2", to: "k1", highlight: true },
            { from: "k2", to: "k3", dashed: true },
          ],
        },
        components: [
          {
            label: "Size-K Min-Heap",
            desc: "Retains the `k` largest frequencies by putting the smallest of the `k + 1` at the root for immediate eviction.",
          },
          {
            label: "Frequency Hash Map",
            desc: "Feeds unique `(freq, val)` pairs into the heap in one pass.",
          },
        ],
        walkthroughSteps: [
          "Count frequencies: `{1: 3, 2: 2, 3: 1}`.",
          "Push `(3, 1)` and `(2, 2)` -> min-heap root is `(2, 2)`.",
          "Push `(1, 3)` -> size becomes `3 > k`, so pop root `(1, 3)`; remaining `[2, 1]` are the top 2.",
        ],
      },
      algorithm: {
        steps: [
          "Count frequencies of all elements in `nums` using a hash map `freq`.",
          "Create a min-heap `pq` ordered by ascending frequency.",
          "For each `(val, count)` in `freq`: push `(count, val)` to `pq`; if `pq.size() > k`, pop the root.",
          "Pop the remaining `k` items from `pq` into the result array.",
        ],
        pseudocode: `function topKFrequent(nums, k):
    freq = frequencyMap(nums)
    pq = MinHeap()
    for (val, count) in freq:
        pq.push((count, val))
        if len(pq) > k:
            pq.pop()
    return [val for (_, val) in pq]`,
      },
      code: {
        cpp: `#include <functional>
#include <queue>
#include <unordered_map>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> topKFrequent(const vector<int>& nums, int k) {
        unordered_map<int, int> freq;
        for (int x : nums) {
            ++freq[x];
        }

        using P = pair<int, int>; // (frequency, value)
        priority_queue<P, vector<P>, greater<P>> minHeap;
        for (const auto& kv : freq) {
            minHeap.emplace(kv.second, kv.first);
            if (static_cast<int>(minHeap.size()) > k) {
                minHeap.pop();
            }
        }

        vector<int> ans;
        ans.reserve(k);
        while (!minHeap.empty()) {
            ans.push_back(minHeap.top().second);
            minHeap.pop();
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> freq = new HashMap<>();
        for (int x : nums) {
            freq.put(x, freq.getOrDefault(x, 0) + 1);
        }

        // Min-heap ordered by frequency ascending
        PriorityQueue<int[]> minHeap = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        for (Map.Entry<Integer, Integer> entry : freq.entrySet()) {
            minHeap.offer(new int[] { entry.getValue(), entry.getKey() });
            if (minHeap.size() > k) {
                minHeap.poll();
            }
        }

        int[] ans = new int[k];
        for (int i = 0; i < k; i++) {
            ans[i] = minHeap.poll()[1];
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Capping `minHeap` at `k + 1` elements guarantees every push/pop costs only `O(log k)`.",
          "Using `pair<int, int>` with `greater<P>` in C++ compares frequencies first cleanly without a custom comparator struct.",
        ],
        equivalenceNote:
          "Both implementations maintain a size-`k` min-heap over `(freq, val)` pairs and extract the surviving `k` elements.",
      },
      complexity: {
        time: "O(N log k)",
        space: "O(N + k)",
        timeExplanation:
          "Building `freq` takes `O(N)` average time, and maintaining a heap of size `<= k` across `U <= N` distinct keys takes `O(U log k)` = `O(N log k)`.",
        spaceExplanation:
          "Hash map stores up to `N` entries and the min-heap stores at most `k + 1` pairs.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Hash Map + Full Descending Sort",
          optimized: "Hash Map + Size-K Min-Heap",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N log N)",
          optimized: "O(N log k)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N + k)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Returns elements automatically sorted by descending frequency.",
          optimized: "Strictly faster `O(N log k)` when `k << N`; low heap memory.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Does unnecessary `O(N log N)` sorting work.",
          optimized: "Degrades to `O(N log N)` if `k == N` (bucket sort gives strict `O(N)`).",
        },
      ],
      preferableReason:
        "The size-`k` min-heap avoids sorting all `N` distinct entries and runs in `O(N log k)` time with tiny memory overhead.",
      tradeoffNote:
        "If `k` can equal `N`, Bucket Sort (array of `N + 1` frequency buckets scanned from `N` down to `1`) achieves guaranteed `O(N)` worst-case time.",
    },
    takeaways: {
      keyConcept:
        "To keep the TOP `k` largest frequencies, maintain a MIN-heap of size `k` so the smallest candidate is always evicted first.",
      algorithmicPattern: "Frequency Counting + Size-K Min-Heap",
      commonMistakes: [
        "Using a max-heap instead of a min-heap when trying to cap heap size at `k`.",
        "Comparing `a[0] - b[0]` in Java comparators instead of `Integer.compare`, or forgetting to handle negative numbers in `nums`.",
      ],
      edgeCases: [
        "Single-element input (`nums = [1], k = 1`): returns `[1]`.",
        "All negative numbers (`nums = [-1, -1, -2, -2, -2, -3], k = 1`): returns `[-2]`.",
      ],
      interviewTips: [
        "Always mention Bucket Sort (`O(N)` time, `O(N)` space) alongside the `O(N log k)` Min-Heap and `O(N)` average Quickselect.",
        "Note why `k == N` makes `O(N log k)` equal `O(N log N)`, whereas Bucket Sort stays strictly linear.",
      ],
      relatedProblemIds: [
        "hand-of-straights",
        "maximum-sum-combination",
        "minimum-cost-to-connect-sticks",
      ],
    },
  },
  {
    id: "traversal-techniques",
    sequenceNumber: 341,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--theory-and-traversals",
    topicTitle: "Theory and traversals",
    title: "Traversal Techniques",
    difficulty: "Core",
    topicTags: ["Graphs"],
    patternTags: ["Graph DFS / Connected Components"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/traversal-techniques",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given an undirected connected graph with `V` vertices numbered `0` to `V - 1` and a list of edges `edges`, implement both Depth-First Search (`dfsOfGraph`) and Breadth-First Search (`bfsOfGraph`) starting from vertex `0`.",
      inputFormat:
        "An integer `V` (number of vertices) and a 2D list `edges` where each pair `[u, v]` represents an undirected edge between `u` and `v`.",
      outputFormat:
        "Return a list/vector of visited vertices in traversal order from `0` for `dfsOfGraph` and `bfsOfGraph` respectively.",
      constraints: [
        "1 <= V, E <= 10^4",
        "0 <= u, v < V",
        "The graph is undirected and connected",
      ],
      examples: [
        {
          input: "V = 5, edges = [[0, 2], [0, 3], [0, 1], [2, 4]]",
          output: "DFS: [0, 2, 4, 3, 1], BFS: [0, 2, 3, 1, 4]",
          explanation:
            "Starting from 0 with neighbor order [2, 3, 1], DFS dives 0 -> 2 -> 4 before backtracking to 3 and 1, while BFS visits level-1 neighbors 2, 3, 1 before level-2 neighbor 4.",
        },
        {
          input: "V = 4, edges = [[0, 1], [0, 3], [1, 2]]",
          output: "DFS: [0, 1, 2, 3], BFS: [0, 1, 3, 2]",
          explanation:
            "DFS explores 0 -> 1 -> 2 then 3; BFS visits 0, then neighbors 1 and 3, then 2 from 1.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> dfsOfGraph(int V, vector<vector<int>> edges)` and `vector<int> bfsOfGraph(int V, vector<vector<int>> edges)` | Java: same methods returning `List<Integer>`.",
    },
    bruteForce: {
      label: "Adjacency Matrix Construction + Full Row Scan",
      intuition: {
        thinking:
          "Before we can traverse from vertex `0`, we need a way to find the neighbors of any vertex `u`. The simplest representation is a `V x V` boolean adjacency matrix where `mat[u][v] = 1` indicates an edge.",
        coreIdea:
          "Allocate a `V x V` matrix `mat`, mark `mat[u][v] = mat[v][u] = 1` for each edge `[u, v]`, and run DFS (recursion) and BFS (queue) by scanning `v = 0 .. V - 1` across row `mat[u]` at every visited vertex.",
        whyItWorks:
          "Scanning every candidate vertex `0 .. V - 1` finds all neighbors of `u` reliably, visiting every reachable node exactly once via a `visited` array.",
      },
      visual: {
        title: "DFS & BFS Graph Trace on V = 5, edges = [[0,2],[0,3],[0,1],[2,4]]",
        caption: "Both DFS and BFS start at node 0 and mark each visited node once.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 360,
          viewBoxHeight: 210,
          nodes: [
            { id: "0", x: 180, y: 38, label: "0", sub: "start", highlight: "accent" },
            { id: "2", x: 90, y: 112, label: "2", sub: "DFS #2", highlight: "success" },
            { id: "3", x: 180, y: 112, label: "3", sub: "BFS lvl1", highlight: "warn" },
            { id: "1", x: 270, y: 112, label: "1", sub: "BFS lvl1", highlight: "warn" },
            { id: "4", x: 90, y: 178, label: "4", sub: "DFS #3", highlight: "success" },
          ],
          edges: [
            { from: "0", to: "2", highlight: true },
            { from: "0", to: "3" },
            { from: "0", to: "1" },
            { from: "2", to: "4", highlight: true },
          ],
        },
        components: [
          {
            label: "Adjacency Matrix",
            desc: "`V x V` table storing `1` where an edge exists, requiring a full row scan per vertex.",
          },
          {
            label: "Visited Guard",
            desc: "Boolean array of size `V` preventing infinite cycles between adjacent vertices.",
          },
        ],
        walkthroughSteps: [
          "Populate the `5 x 5` matrix with symmetric edges `[0,2], [0,3], [0,1], [2,4]`.",
          "DFS scans row 0 (`1, 2, 3`), dives down `0 -> 1`, backtracks, explores `2 -> 4`, then `3`.",
          "BFS enqueues `0`, scans row 0 to enqueue `1, 2, 3`, then pops `2` to enqueue `4`.",
        ],
      },
      algorithm: {
        steps: [
          "Build a `V x V` adjacency matrix `mat` initialized to `0`, setting `mat[u][v] = mat[v][u] = 1` for every edge.",
          "For `dfsOfGraph`: initialize `vis[V] = false`, run recursive `dfs(0)` scanning `v = 0 .. V - 1` where `mat[u][v] == 1 && !vis[v]`.",
          "For `bfsOfGraph`: push `0` into a queue and set `vis[0] = true`; pop `u`, append to result, and scan `v = 0 .. V - 1` pushing unvisited neighbors.",
          "Return the collected traversal sequence.",
        ],
        pseudocode: `dfsOfGraph(V, edges):
    mat = buildAdjMatrix(V, edges)
    vis = array(V, false)
    res = []
    dfs(0, mat, vis, res)
    return res

bfsOfGraph(V, edges):
    mat = buildAdjMatrix(V, edges)
    vis = array(V, false)
    q = queue([0]); vis[0] = true
    res = []
    while q not empty:
        u = q.pop(); res.append(u)
        for v from 0 to V - 1:
            if mat[u][v] == 1 and not vis[v]:
                vis[v] = true; q.push(v)
    return res`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

class Solution {
private:
    void dfsHelper(int u, const vector<vector<int>>& mat, vector<bool>& vis, vector<int>& res) {
        vis[u] = true;
        res.push_back(u);
        int V = static_cast<int>(mat.size());
        for (int v = 0; v < V; ++v) {
            if (mat[u][v] == 1 && !vis[v]) {
                dfsHelper(v, mat, vis, res);
            }
        }
    }

public:
    vector<int> dfsOfGraph(int V, vector<vector<int>> edges) {
        vector<vector<int>> mat(V, vector<int>(V, 0));
        for (const auto& e : edges) {
            mat[e[0]][e[1]] = 1;
            mat[e[1]][e[0]] = 1;
        }
        vector<bool> vis(V, false);
        vector<int> res;
        dfsHelper(0, mat, vis, res);
        return res;
    }

    vector<int> bfsOfGraph(int V, vector<vector<int>> edges) {
        vector<vector<int>> mat(V, vector<int>(V, 0));
        for (const auto& e : edges) {
            mat[e[0]][e[1]] = 1;
            mat[e[1]][e[0]] = 1;
        }
        vector<bool> vis(V, false);
        vector<int> res;
        queue<int> q;
        vis[0] = true;
        q.push(0);

        while (!q.empty()) {
            int u = q.front();
            q.pop();
            res.push_back(u);
            for (int v = 0; v < V; ++v) {
                if (mat[u][v] == 1 && !vis[v]) {
                    vis[v] = true;
                    q.push(v);
                }
            }
        }
        return res;
    }
};`,
        java: `import java.util.*;

class Solution {
    private void dfsHelper(int u, int[][] mat, boolean[] vis, List<Integer> res) {
        vis[u] = true;
        res.add(u);
        for (int v = 0; v < mat.length; v++) {
            if (mat[u][v] == 1 && !vis[v]) {
                dfsHelper(v, mat, vis, res);
            }
        }
    }

    public List<Integer> dfsOfGraph(int V, List<List<Integer>> edges) {
        int[][] mat = new int[V][V];
        for (List<Integer> e : edges) {
            int u = e.get(0), v = e.get(1);
            mat[u][v] = 1;
            mat[v][u] = 1;
        }
        boolean[] vis = new boolean[V];
        List<Integer> res = new ArrayList<>();
        dfsHelper(0, mat, vis, res);
        return res;
    }

    public List<Integer> bfsOfGraph(int V, List<List<Integer>> edges) {
        int[][] mat = new int[V][V];
        for (List<Integer> e : edges) {
            int u = e.get(0), v = e.get(1);
            mat[u][v] = 1;
            mat[v][u] = 1;
        }
        boolean[] vis = new boolean[V];
        List<Integer> res = new ArrayList<>();
        Queue<Integer> q = new ArrayDeque<>();
        vis[0] = true;
        q.offer(0);

        while (!q.isEmpty()) {
            int u = q.poll();
            res.add(u);
            for (int v = 0; v < V; v++) {
                if (mat[u][v] == 1 && !vis[v]) {
                    vis[v] = true;
                    q.offer(v);
                }
            }
        }
        return res;
    }
}`,
        lineByLineNotes: [
          "Marking `vis[v] = true` at enqueue time (rather than dequeue time) prevents the same vertex from entering the queue multiple times.",
          "Notice that an adjacency matrix iterates neighbors in ascending vertex order `0..V-1` and uses `O(V^2)` memory.",
        ],
        equivalenceNote:
          "Both C++ and Java construct an identical `V x V` undirected matrix and traverse neighbors in index order `0 .. V - 1`.",
      },
      complexity: {
        time: "O(V^2)",
        space: "O(V^2)",
        timeExplanation:
          "Every one of the `V` vertices scans an entire matrix row of length `V`, requiring `Theta(V^2)` time even on sparse graphs.",
        spaceExplanation:
          "Allocates a `V x V` integer matrix (`10^8` entries when `V = 10^4`).",
      },
    },
    optimized: {
      label: "Adjacency List with DFS and BFS",
      intuition: {
        thinking:
          "Sparse graphs (`V, E <= 10^4`) have far fewer edges than `V^2`. Instead of storing `V - 1` zeros for non-edges, we should store only each vertex's actual incident neighbors in an adjacency list so every traversal touches only existing edges.",
        coreIdea:
          "Build `adj` of size `V` where `adj[u]` lists all neighbors of `u` in edge-appearance order. Run recursive DFS (with `vis[]`) and queue-based BFS (with `vis[]` marked on enqueue) starting from vertex `0`.",
        whyItWorks:
          "Each vertex is visited once and each undirected edge is inspected twice (once from each endpoint), giving optimal linear time `O(V + E)`.",
        bruteForceBottleneck:
          "The `V x V` adjacency matrix allocates `O(V^2)` space and spends `O(V^2)` time checking absent edges.",
        eliminatedWork:
          "Skips non-existent edges completely and reduces memory from quadratic `O(V^2)` to linear `O(V + E)`.",
        techniqueUsed: "Adjacency List + Recursive DFS & Queue BFS",
        comparisonWithBruteForce:
          "Reduces both time and space from `O(V^2)` to `O(V + E)`, making `V = 10^4` fast and memory-safe.",
      },
      visual: {
        title: "Adjacency List DFS & BFS Order on V = 5",
        caption: "adj[0]=[2,3,1] produces DFS [0,2,4,3,1] and BFS [0,2,3,1,4].",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 360,
          viewBoxHeight: 210,
          nodes: [
            { id: "0", x: 180, y: 36, label: "0", sub: "adj:[2,3,1]", highlight: "accent" },
            { id: "2", x: 85, y: 112, label: "2", sub: "adj:[0,4]", highlight: "success" },
            { id: "3", x: 180, y: 112, label: "3", sub: "adj:[0]", highlight: "warn" },
            { id: "1", x: 275, y: 112, label: "1", sub: "adj:[0]", highlight: "warn" },
            { id: "4", x: 85, y: 180, label: "4", sub: "adj:[2]", highlight: "success" },
          ],
          edges: [
            { from: "0", to: "2", highlight: true },
            { from: "0", to: "3" },
            { from: "0", to: "1" },
            { from: "2", to: "4", highlight: true },
          ],
        },
        components: [
          {
            label: "Adjacency List",
            desc: "Stores only actual edges, keeping neighbor iteration proportional to `deg(u)`.",
          },
          {
            label: "Call Stack vs Queue",
            desc: "DFS recurses deep down `0 -> 2 -> 4` first; BFS uses a FIFO queue to exhaust `2, 3, 1` before `4`.",
          },
        ],
        walkthroughSteps: [
          "Build `adj`: `0:[2,3,1], 1:[0], 2:[0,4], 3:[0], 4:[2]`.",
          "DFS from 0: visits `0 -> 2 -> 4`, backtracks to `0`, then visits `3` and `1` -> `[0,2,4,3,1]`.",
          "BFS from 0: pops `0` and enqueues `2, 3, 1`; pops `2` and enqueues `4` -> `[0,2,3,1,4]`.",
        ],
      },
      algorithm: {
        steps: [
          "Construct `adj` of `V` empty lists and push `v` to `adj[u]` and `u` to `adj[v]` for each edge `[u, v]`.",
          "For `dfsOfGraph`: initialize `vis[V] = false` and invoke recursive `dfs(0)` appending `u` on entry and recursing on each unvisited `v` in `adj[u]`.",
          "For `bfsOfGraph`: initialize `vis[V] = false`, mark `vis[0] = true`, enqueue `0`, and loop while the queue is non-empty, popping `u`, recording `u`, and enqueuing all unvisited `v` in `adj[u]`.",
        ],
        pseudocode: `dfsOfGraph(V, edges):
    adj = buildAdjList(V, edges)
    vis = array(V, false); res = []
    dfs(u):
        vis[u] = true; res.append(u)
        for v in adj[u]:
            if not vis[v]: dfs(v)
    dfs(0)
    return res

bfsOfGraph(V, edges):
    adj = buildAdjList(V, edges)
    vis = array(V, false); vis[0] = true
    q = queue([0]); res = []
    while q not empty:
        u = q.pop(); res.append(u)
        for v in adj[u]:
            if not vis[v]:
                vis[v] = true; q.push(v)
    return res`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

class Solution {
private:
    vector<vector<int>> buildAdj(int V, const vector<vector<int>>& edges) {
        vector<vector<int>> adj(V);
        for (const auto& e : edges) {
            adj[e[0]].push_back(e[1]);
            adj[e[1]].push_back(e[0]);
        }
        return adj;
    }

    void dfsHelper(int u, const vector<vector<int>>& adj, vector<bool>& vis, vector<int>& res) {
        vis[u] = true;
        res.push_back(u);
        for (int v : adj[u]) {
            if (!vis[v]) {
                dfsHelper(v, adj, vis, res);
            }
        }
    }

public:
    vector<int> dfsOfGraph(int V, vector<vector<int>> edges) {
        vector<vector<int>> adj = buildAdj(V, edges);
        vector<bool> vis(V, false);
        vector<int> res;
        res.reserve(V);
        dfsHelper(0, adj, vis, res);
        return res;
    }

    vector<int> bfsOfGraph(int V, vector<vector<int>> edges) {
        vector<vector<int>> adj = buildAdj(V, edges);
        vector<bool> vis(V, false);
        vector<int> res;
        res.reserve(V);
        queue<int> q;

        vis[0] = true;
        q.push(0);

        while (!q.empty()) {
            int u = q.front();
            q.pop();
            res.push_back(u);
            for (int v : adj[u]) {
                if (!vis[v]) {
                    vis[v] = true;
                    q.push(v);
                }
            }
        }
        return res;
    }
};`,
        java: `import java.util.*;

class Solution {
    private List<List<Integer>> buildAdj(int V, List<List<Integer>> edges) {
        List<List<Integer>> adj = new ArrayList<>(V);
        for (int i = 0; i < V; i++) {
            adj.add(new ArrayList<>());
        }
        for (List<Integer> e : edges) {
            int u = e.get(0), v = e.get(1);
            adj.get(u).add(v);
            adj.get(v).add(u);
        }
        return adj;
    }

    private void dfsHelper(int u, List<List<Integer>> adj, boolean[] vis, List<Integer> res) {
        vis[u] = true;
        res.add(u);
        for (int v : adj.get(u)) {
            if (!vis[v]) {
                dfsHelper(v, adj, vis, res);
            }
        }
    }

    public List<Integer> dfsOfGraph(int V, List<List<Integer>> edges) {
        List<List<Integer>> adj = buildAdj(V, edges);
        boolean[] vis = new boolean[V];
        List<Integer> res = new ArrayList<>(V);
        dfsHelper(0, adj, vis, res);
        return res;
    }

    public List<Integer> bfsOfGraph(int V, List<List<Integer>> edges) {
        List<List<Integer>> adj = buildAdj(V, edges);
        boolean[] vis = new boolean[V];
        List<Integer> res = new ArrayList<>(V);
        Queue<Integer> q = new ArrayDeque<>();

        vis[0] = true;
        q.offer(0);

        while (!q.isEmpty()) {
            int u = q.poll();
            res.add(u);
            for (int v : adj.get(u)) {
                if (!vis[v]) {
                    vis[v] = true;
                    q.offer(v);
                }
            }
        }
        return res;
    }
}`,
        lineByLineNotes: [
          "Sharing `buildAdj` ensures both traversals interpret the input `edges` consistently without duplicated setup.",
          "Both traversals assume vertex `0` exists (`V >= 1`) and mark `vis` immediately upon enqueue/entry.",
        ],
        equivalenceNote:
          "Both C++ and Java construct identical undirected adjacency lists in edge order and return exact DFS and BFS orderings.",
      },
      complexity: {
        time: "O(V + E)",
        space: "O(V + E)",
        timeExplanation:
          "Building the adjacency list takes `O(V + E)`, and both DFS and BFS visit every vertex once and scan each edge twice (`O(V + E)`).",
        spaceExplanation:
          "The adjacency list stores `2E` entries across `V` lists, plus `O(V)` for the `visited` array and stack/queue.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "V x V Adjacency Matrix + DFS/BFS",
          optimized: "Adjacency List + DFS/BFS",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(V^2)",
          optimized: "O(V + E)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(V^2)",
          optimized: "O(V + E)",
        },
        {
          parameter: "Advantages",
          bruteForce: "`O(1)` edge lookup between arbitrary pairs `(u, v)`.",
          optimized: "Optimal linear time and memory for sparse graphs up to `V = 10^4+`.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Memory overflow (`400 MB`) and `O(V^2)` slowdown for `V = 10^4`.",
          optimized: "Checking whether a specific edge `(u, v)` exists takes `O(deg(u))`.",
        },
      ],
      preferableReason:
        "Real-world and interview graphs with `V <= 10^4` are sparse, making Adjacency List + DFS/BFS essential to stay within memory and time limits.",
      tradeoffNote:
        "If `V <= 300` and edge queries `hasEdge(u, v)` dominate, an adjacency matrix can be preferable.",
    },
    takeaways: {
      keyConcept:
        "Representing a sparse graph as an adjacency list allows DFS (stack/recursion) and BFS (queue) to run in optimal `O(V + E)` time.",
      algorithmicPattern: "Graph Adjacency List + DFS & BFS Traversal",
      commonMistakes: [
        "Marking `vis[v] = true` when popping from the BFS queue rather than when pushing, which enqueues nodes multiple times.",
        "Adding only `adj[u].push_back(v)` instead of both directions on an undirected graph.",
      ],
      edgeCases: [
        "Single vertex (`V = 1, edges = []`): both DFS and BFS return `[0]`.",
        "Graph with cycles or parallel edges: `vis[]` prevents infinite recursion or looping.",
      ],
      interviewTips: [
        "Mention recursive stack overflow risk in DFS when `V` reaches `10^5` on a path graph—switch to an explicit stack if needed.",
        "Point out that BFS automatically discovers shortest paths in unweighted graphs, whereas DFS excels at backtracking and topological structure.",
      ],
      relatedProblemIds: [
        "connected-components",
        "number-of-provinces",
        "detect-a-cycle-in-an-undirected-graph",
      ],
    },
  },
  {
    id: "connected-components",
    sequenceNumber: 342,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--theory-and-traversals",
    topicTitle: "Theory and traversals",
    title: "Connected Components",
    difficulty: "Core",
    topicTags: ["Graphs"],
    patternTags: ["Graph DFS / Connected Components"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/connected-components",
      leetcodeUrl: "https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/connected-components",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given an undirected graph with `V` vertices numbered `0` to `V - 1` and a list of undirected `edges`, find the total number of connected components (including isolated vertices).",
      inputFormat:
        "An integer `V` and a 2D list `edges` where each `[a, b]` denotes an undirected edge.",
      outputFormat:
        "Return an integer equal to the number of connected components in the graph.",
      constraints: [
        "1 <= V, edges.length <= 10^4",
        "0 <= edges[i][0], edges[i][1] < V",
        "All edges are unique",
      ],
      examples: [
        {
          input: "V = 4, edges = [[0, 1], [1, 2]]",
          output: "2",
          explanation:
            "Vertices {0, 1, 2} form one component and isolated vertex {3} forms the second.",
        },
        {
          input: "V = 7, edges = [[0, 1], [1, 2], [2, 3], [4, 5]]",
          output: "3",
          explanation:
            "The three connected components are {0, 1, 2, 3}, {4, 5}, and {6}.",
        },
      ],
      starterSignatureNote:
        "C++: `int findNumberOfComponent(int V, vector<vector<int>>& edges)` | Java: `public int findNumberOfComponent(int V, List<List<Integer>> edges)`.",
    },
    bruteForce: {
      label: "Direct Edge-List Scan BFS per Component",
      intuition: {
        thinking:
          "Without building an adjacency list, we can still discover every vertex reachable from an unvisited start node `s` by scanning all `E` edges whenever we expand a node from our BFS queue.",
        coreIdea:
          "Maintain `vis[V] = false`. Loop `i` from `0` to `V - 1`: whenever `!vis[i]`, increment `components` and launch a BFS from `i` that iterates through the raw `edges` list at each popped vertex `u` to find unvisited neighbors.",
        whyItWorks:
          "Every BFS exhausts the entire connected component containing `i`, so `components` is incremented exactly once per disjoint subgraph.",
      },
      visual: {
        title: "Connected Components on V = 4, edges = [[0,1], [1,2]]",
        caption: "Component 1 covers {0, 1, 2}; isolated vertex 3 forms Component 2.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 340,
          viewBoxHeight: 160,
          nodes: [
            { id: "0", x: 55, y: 80, label: "0", sub: "comp 1", highlight: "success" },
            { id: "1", x: 140, y: 80, label: "1", sub: "comp 1", highlight: "success" },
            { id: "2", x: 225, y: 80, label: "2", sub: "comp 1", highlight: "success" },
            { id: "3", x: 300, y: 80, label: "3", sub: "comp 2", highlight: "warn" },
          ],
          edges: [
            { from: "0", to: "1", highlight: true },
            { from: "1", to: "2", highlight: true },
          ],
        },
        components: [
          {
            label: "Outer Vertex Loop",
            desc: "Iterates `0 .. V - 1` so even isolated vertices like `3` are counted.",
          },
          {
            label: "Edge-List Scan",
            desc: "Scans all `E` edges per popped node instead of querying a prebuilt adjacency list.",
          },
        ],
        walkthroughSteps: [
          "`i = 0` is unvisited: increment `components = 1` and run BFS scanning `edges` to mark `0, 1, 2`.",
          "`i = 1` and `i = 2` are already visited -> skipped.",
          "`i = 3` is unvisited: increment `components = 2`, scan finds no incident edges, return `2`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `vis[V] = false` and `components = 0`.",
          "Loop `start` from `0` to `V - 1`.",
          "If `!vis[start]`, increment `components`, set `vis[start] = true`, and push `start` into a queue `q`.",
          "While `q` is non-empty, pop `u` and scan every edge `[a, b]` in `edges`: if `a == u && !vis[b]` (or `b == u && !vis[a]`), mark the neighbor visited and enqueue it.",
          "Return `components`.",
        ],
        pseudocode: `function findNumberOfComponent(V, edges):
    vis = array(V, false)
    components = 0
    for start from 0 to V - 1:
        if vis[start]: continue
        components += 1
        vis[start] = true
        q = queue([start])
        while q not empty:
            u = q.pop()
            for [a, b] in edges:
                if a == u and not vis[b]:
                    vis[b] = true; q.push(b)
                else if b == u and not vis[a]:
                    vis[a] = true; q.push(a)
    return components`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    int findNumberOfComponent(int V, vector<vector<int>>& edges) {
        vector<bool> vis(V, false);
        int components = 0;

        for (int start = 0; start < V; ++start) {
            if (vis[start]) continue;
            ++components;
            vis[start] = true;
            queue<int> q;
            q.push(start);

            while (!q.empty()) {
                int u = q.front();
                q.pop();
                // Brute-force edge scan per popped vertex
                for (const auto& e : edges) {
                    if (e[0] == u && !vis[e[1]]) {
                        vis[e[1]] = true;
                        q.push(e[1]);
                    } else if (e[1] == u && !vis[e[0]]) {
                        vis[e[0]] = true;
                        q.push(e[0]);
                    }
                }
            }
        }
        return components;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int findNumberOfComponent(int V, List<List<Integer>> edges) {
        boolean[] vis = new boolean[V];
        int components = 0;

        for (int start = 0; start < V; start++) {
            if (vis[start]) continue;
            components++;
            vis[start] = true;
            Queue<Integer> q = new ArrayDeque<>();
            q.offer(start);

            while (!q.isEmpty()) {
                int u = q.poll();
                // Brute-force edge scan per popped vertex
                for (List<Integer> e : edges) {
                    int a = e.get(0), b = e.get(1);
                    if (a == u && !vis[b]) {
                        vis[b] = true;
                        q.offer(b);
                    } else if (b == u && !vis[a]) {
                        vis[a] = true;
                        q.offer(a);
                    }
                }
            }
        }
        return components;
    }
}`,
        lineByLineNotes: [
          "Every vertex enters the queue at most once, so the raw edge-list scan runs `V` times.",
          "Isolated vertices trigger an immediate `O(E)` scan that finds zero neighbors, still contributing `1` to `components`.",
        ],
        equivalenceNote:
          "Both implementations iterate `0 .. V - 1` and execute identical edge-list-scanning BFS passes.",
      },
      complexity: {
        time: "O(V * E)",
        space: "O(V)",
        timeExplanation:
          "Each of the `V` vertices is popped once and scans all `E` edges, yielding `O(V * E)` time.",
        spaceExplanation:
          "Uses only `O(V)` space for `vis` and the BFS queue without allocating an adjacency list.",
      },
    },
    optimized: {
      label: "Adjacency List + DFS Component Counting",
      intuition: {
        thinking:
          "Repeatedly scanning the entire edge list for every vertex wastes `O(E)` work per node. Pre-indexing edges into an adjacency list lets each vertex inspect only its incident neighbors in `O(V + E)` total time.",
        coreIdea:
          "Build `adj` of size `V` from `edges`, initialize `vis[V] = false`, and run DFS from each unvisited vertex `0 .. V - 1`, incrementing `components` per DFS launch.",
        whyItWorks:
          "Each DFS visits all nodes in one connected component in time proportional to that component's vertices and edges, summing to `O(V + E)` globally.",
        bruteForceBottleneck:
          "Scanning every edge in `edges` for each of `V` popped nodes takes `O(V * E)` (`10^8` checks when `V = E = 10^4`).",
        eliminatedWork:
          "Pre-groups edges by endpoint once so every edge is examined only twice across the whole algorithm.",
        techniqueUsed: "Adjacency List + Multi-Source Component DFS",
        comparisonWithBruteForce:
          "Drops runtime from `O(V * E)` to linear `O(V + E)` using `O(V + E)` adjacency storage.",
      },
      visual: {
        title: "Adjacency List Component DFS on V = 4, edges = [[0,1], [1,2]]",
        caption: "DFS from 0 marks {0, 1, 2}; outer loop finds unvisited 3 and increments components to 2.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 340,
          viewBoxHeight: 160,
          nodes: [
            { id: "0", x: 55, y: 80, label: "0", sub: "adj:[1]", highlight: "accent" },
            { id: "1", x: 140, y: 80, label: "1", sub: "adj:[0,2]", highlight: "success" },
            { id: "2", x: 225, y: 80, label: "2", sub: "adj:[1]", highlight: "success" },
            { id: "3", x: 300, y: 80, label: "3", sub: "adj:[]", highlight: "warn" },
          ],
          edges: [
            { from: "0", to: "1", highlight: true },
            { from: "1", to: "2", highlight: true },
          ],
        },
        components: [
          {
            label: "Adjacency List",
            desc: "`0:[1], 1:[0,2], 2:[1], 3:[]` enables `O(deg(u))` neighbor lookup.",
          },
          {
            label: "DFS Component Flood",
            desc: "Marks every reachable node in one connected piece before returning to the outer loop.",
          },
        ],
        walkthroughSteps: [
          "Build `adj` in `O(V + E)`.",
          "`i = 0` is unvisited -> `components = 1`, `dfs(0)` marks `0 -> 1 -> 2`.",
          "`i = 1, 2` skipped; `i = 3` unvisited -> `components = 2`, `dfs(3)` marks `3`; return `2`.",
        ],
      },
      algorithm: {
        steps: [
          "Build an undirected adjacency list `adj` of size `V` from `edges`.",
          "Initialize `vis[V] = false` and `components = 0`.",
          "For `i = 0` to `V - 1`: if `!vis[i]`, increment `components` and run `dfs(i)` to mark the entire component.",
          "Return `components`.",
        ],
        pseudocode: `function findNumberOfComponent(V, edges):
    adj = buildAdjList(V, edges)
    vis = array(V, false)
    components = 0
    for i from 0 to V - 1:
        if not vis[i]:
            components += 1
            dfs(i, adj, vis)
    return components`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    void dfs(int u, const vector<vector<int>>& adj, vector<bool>& vis) {
        vis[u] = true;
        for (int v : adj[u]) {
            if (!vis[v]) {
                dfs(v, adj, vis);
            }
        }
    }

public:
    int findNumberOfComponent(int V, vector<vector<int>>& edges) {
        vector<vector<int>> adj(V);
        for (const auto& e : edges) {
            adj[e[0]].push_back(e[1]);
            adj[e[1]].push_back(e[0]);
        }

        vector<bool> vis(V, false);
        int components = 0;
        for (int i = 0; i < V; ++i) {
            if (!vis[i]) {
                ++components;
                dfs(i, adj, vis);
            }
        }
        return components;
    }
};`,
        java: `import java.util.*;

class Solution {
    private void dfs(int u, List<List<Integer>> adj, boolean[] vis) {
        vis[u] = true;
        for (int v : adj.get(u)) {
            if (!vis[v]) {
                dfs(v, adj, vis);
            }
        }
    }

    public int findNumberOfComponent(int V, List<List<Integer>> edges) {
        List<List<Integer>> adj = new ArrayList<>(V);
        for (int i = 0; i < V; i++) {
            adj.add(new ArrayList<>());
        }
        for (List<Integer> e : edges) {
            int u = e.get(0), v = e.get(1);
            adj.get(u).add(v);
            adj.get(v).add(u);
        }

        boolean[] vis = new boolean[V];
        int components = 0;
        for (int i = 0; i < V; i++) {
            if (!vis[i]) {
                components++;
                dfs(i, adj, vis);
            }
        }
        return components;
    }
}`,
        lineByLineNotes: [
          "The outer `for` loop ensures disconnected clusters and isolated nodes are all counted.",
          "Disjoint Set Union (Union-Find) is an equally fast alternative that avoids allocating adjacency vectors.",
        ],
        equivalenceNote:
          "Both implementations construct an undirected adjacency list and count DFS component roots.",
      },
      complexity: {
        time: "O(V + E)",
        space: "O(V + E)",
        timeExplanation:
          "Adjacency list construction and component DFS both visit each vertex once and each undirected edge twice.",
        spaceExplanation:
          "Stores `V` adjacency lists with `2E` neighbor entries plus `O(V)` for `vis` and recursion stack.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Edge-List Scanning BFS",
          optimized: "Adjacency List + DFS",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(V * E)",
          optimized: "O(V + E)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(V)",
          optimized: "O(V + E)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Avoids allocating an adjacency list.",
          optimized: "Linear `O(V + E)` scaling for `V, E = 10^4`.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic `10^8` edge scans when `V` and `E` are large.",
          optimized: "Uses `O(V + E)` extra memory for adjacency lists.",
        },
      ],
      preferableReason:
        "Adjacency List + DFS scales linearly in `V + E`, avoiding `O(V * E)` edge-scan bottlenecks.",
      tradeoffNote:
        "Using Union-Find (DSU) reduces space to `O(V)` while keeping nearly linear `O(V + E * alpha(V))` time.",
    },
    takeaways: {
      keyConcept:
        "Looping over all `V` vertices and launching a traversal from each unvisited vertex counts connected components in `O(V + E)`.",
      algorithmicPattern: "Graph Connected Components (DFS / BFS / DSU)",
      commonMistakes: [
        "Only running DFS from vertex `0` and missing disconnected components.",
        "Forgetting isolated vertices that appear in zero edges.",
      ],
      edgeCases: [
        "`edges` is empty: returns `V` because every vertex is its own isolated component.",
        "Single connected component (`E >= V - 1` spanning all nodes): returns `1`.",
      ],
      interviewTips: [
        "Highlight Union-Find (starting `components = V` and decrementing on every successful `union`) when asked for `O(V)` auxiliary space.",
        "Point out that iterative BFS avoids stack overflow on deep `10^4`-length paths.",
      ],
      relatedProblemIds: [
        "traversal-techniques",
        "number-of-provinces",
        "number-of-islands",
      ],
    },
  },
  {
    id: "number-of-provinces",
    sequenceNumber: 343,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--traversal-problems",
    topicTitle: "Traversal Problems",
    title: "Number of provinces",
    difficulty: "Core",
    topicTags: ["Graphs"],
    patternTags: ["Graph DFS / Connected Components"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/number-of-provinces",
      leetcodeUrl: "https://leetcode.com/problems/number-of-provinces/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/number-of-provinces",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an `n x n` symmetric adjacency matrix `adj` where `adj[i][j] == 1` indicates a direct connection between city `i` and city `j` (and `0` otherwise), find the total number of provinces. A province is a maximal group of directly or indirectly connected cities.",
      inputFormat:
        "An `n x n` integer matrix `adj` containing `0`s and `1`s with `adj[i][i] == 1`.",
      outputFormat:
        "Return an integer equal to the total number of provinces.",
      constraints: [
        "1 <= V <= 300",
        "V == adj.length == adj[i].length",
        "adj[i][j] is 0 or 1, adj[i][i] == 1, adj[i][j] == adj[j][i]",
      ],
      examples: [
        {
          input: "adj = [[1, 0, 0, 1], [0, 1, 1, 0], [0, 1, 1, 0], [1, 0, 0, 1]]",
          output: "2",
          explanation:
            "Cities {0, 3} are directly connected and {1, 2} are directly connected, forming 2 disjoint provinces.",
        },
        {
          input: "adj = [[1, 0, 1], [0, 1, 0], [1, 0, 1]]",
          output: "2",
          explanation:
            "Cities {0, 2} form one province and city {1} forms another.",
        },
      ],
      starterSignatureNote:
        "C++: `int numProvinces(vector<vector<int>> adj)` | Java: `public int numProvinces(int[][] adj)`.",
    },
    bruteForce: {
      label: "Transitive Closure (Warshall) + Unique Component Roots",
      intuition: {
        thinking:
          "If two cities belong to the same province, there is a path of intermediate cities connecting them. By running Warshall's transitive closure over every intermediate pivot `k`, we can directly compute full reachability `reach[i][j]` for all pairs and then count distinct equivalence classes.",
        coreIdea:
          "Clone `adj` into `reach`. For every intermediate city `k`, update `reach[i][j] |= (reach[i][k] & reach[k][j])`. Afterward, sweep `i = 0 .. V - 1`; if city `i` is not yet grouped, increment `provinces` and mark all `j` with `reach[i][j] == 1` as grouped.",
        whyItWorks:
          "Transitive closure turns indirect paths into direct `1` entries in `reach`, making each province an identical clique row.",
      },
      visual: {
        title: "Province Graph on adj = [[1,0,0,1],[0,1,1,0],[0,1,1,0],[1,0,0,1]]",
        caption: "Cities {0, 3} form Province 1 and cities {1, 2} form Province 2.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 320,
          viewBoxHeight: 160,
          nodes: [
            { id: "0", x: 70, y: 45, label: "0", sub: "prov 1", highlight: "success" },
            { id: "3", x: 70, y: 120, label: "3", sub: "prov 1", highlight: "success" },
            { id: "1", x: 240, y: 45, label: "1", sub: "prov 2", highlight: "warn" },
            { id: "2", x: 240, y: 120, label: "2", sub: "prov 2", highlight: "warn" },
          ],
          edges: [
            { from: "0", to: "3", highlight: true },
            { from: "1", to: "2", highlight: true },
          ],
        },
        components: [
          {
            label: "Reachability Matrix",
            desc: "Cloned `V x V` matrix closed under `reach[i][k] && reach[k][j]`.",
          },
          {
            label: "Grouped Marker",
            desc: "Avoids double-counting cities already assigned to a province.",
          },
        ],
        walkthroughSteps: [
          "Initialize `reach` from `adj`.",
          "Run `k, i, j` triple loop to propagate all indirect connections.",
          "`i = 0` marks `{0, 3}` as Province 1; `i = 1` marks `{1, 2}` as Province 2; return `2`.",
        ],
      },
      algorithm: {
        steps: [
          "Copy `adj` into a `V x V` matrix `reach`.",
          "For `k = 0 .. V - 1`, `i = 0 .. V - 1`, `j = 0 .. V - 1`: if `reach[i][k] == 1 && reach[k][j] == 1`, set `reach[i][j] = 1`.",
          "Initialize `grouped[V] = false` and `provinces = 0`.",
          "For `i = 0 .. V - 1`: if `!grouped[i]`, increment `provinces` and mark `grouped[j] = true` for all `j` where `reach[i][j] == 1`.",
          "Return `provinces`.",
        ],
        pseudocode: `function numProvinces(adj):
    V = len(adj)
    reach = copy(adj)
    for k from 0 to V - 1:
        for i from 0 to V - 1:
            if reach[i][k] == 0: continue
            for j from 0 to V - 1:
                if reach[k][j] == 1: reach[i][j] = 1
    grouped = array(V, false); provinces = 0
    for i from 0 to V - 1:
        if not grouped[i]:
            provinces += 1
            for j from 0 to V - 1:
                if reach[i][j] == 1: grouped[j] = true
    return provinces`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int numProvinces(vector<vector<int>> adj) {
        int V = static_cast<int>(adj.size());
        vector<vector<int>> reach = adj;

        // Warshall transitive closure
        for (int k = 0; k < V; ++k) {
            for (int i = 0; i < V; ++i) {
                if (reach[i][k] == 0) continue;
                for (int j = 0; j < V; ++j) {
                    if (reach[k][j] == 1) {
                        reach[i][j] = 1;
                    }
                }
            }
        }

        vector<bool> grouped(V, false);
        int provinces = 0;
        for (int i = 0; i < V; ++i) {
            if (!grouped[i]) {
                ++provinces;
                for (int j = 0; j < V; ++j) {
                    if (reach[i][j] == 1) {
                        grouped[j] = true;
                    }
                }
            }
        }
        return provinces;
    }
};`,
        java: `class Solution {
    public int numProvinces(int[][] adj) {
        int V = adj.length;
        int[][] reach = new int[V][V];
        for (int i = 0; i < V; i++) {
            System.arraycopy(adj[i], 0, reach[i], 0, V);
        }

        // Warshall transitive closure
        for (int k = 0; k < V; k++) {
            for (int i = 0; i < V; i++) {
                if (reach[i][k] == 0) continue;
                for (int j = 0; j < V; j++) {
                    if (reach[k][j] == 1) {
                        reach[i][j] = 1;
                    }
                }
            }
        }

        boolean[] grouped = new boolean[V];
        int provinces = 0;
        for (int i = 0; i < V; i++) {
            if (!grouped[i]) {
                provinces++;
                for (int j = 0; j < V; j++) {
                    if (reach[i][j] == 1) {
                        grouped[j] = true;
                    }
                }
            }
        }
        return provinces;
    }
}`,
        lineByLineNotes: [
          "Skipping `i` when `reach[i][k] == 0` avoids needless inner-loop work while preserving `O(V^3)` worst-case behavior.",
          "Cloning `adj` ensures the input matrix is not mutated in Java.",
        ],
        equivalenceNote:
          "Both implementations compute the exact Warshall transitive closure and count distinct reachability components.",
      },
      complexity: {
        time: "O(V^3)",
        space: "O(V^2)",
        timeExplanation:
          "The three nested loops of Warshall's algorithm perform up to `V^3` operations.",
        spaceExplanation:
          "Clones the `V x V` reachability matrix.",
      },
    },
    optimized: {
      label: "Direct Matrix DFS Without Extra Adjacency List",
      intuition: {
        thinking:
          "Computing all-pairs reachability with a triple loop is overkill when we only need to count connected components. Since `adj` is already a `V x V` matrix, running DFS directly across row `adj[u]` visits every city in a province in `O(V^2)` total time and only `O(V)` auxiliary space.",
        coreIdea:
          "Maintain `vis[V] = false`. For `i = 0 .. V - 1`, whenever `!vis[i]`, increment `provinces` and run `dfs(i)` which scans `j = 0 .. V - 1` and recurses on `j` whenever `adj[u][j] == 1 && !vis[j]`.",
        whyItWorks:
          "Each vertex `u` is entered into `dfs` once, so its row `adj[u]` is scanned once, inspecting every matrix entry at most once.",
        bruteForceBottleneck:
          "Warshall's triple loop runs `O(V^3)` work and allocates an extra `V x V` matrix copy.",
        eliminatedWork:
          "Eliminates the `k`-pivot loop and the `O(V^2)` matrix clone by traversing `adj` directly with a `O(V)` visited array.",
        techniqueUsed: "Direct Adjacency-Matrix DFS",
        comparisonWithBruteForce:
          "Improves time from `O(V^3)` to optimal `O(V^2)` (matching the input matrix size) and cuts extra space from `O(V^2)` to `O(V)`.",
      },
      visual: {
        title: "Direct Matrix DFS Provinces on V = 4",
        caption: "DFS(0) visits 0 -> 3; DFS(1) visits 1 -> 2, yielding 2 provinces.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 320,
          viewBoxHeight: 160,
          nodes: [
            { id: "0", x: 70, y: 45, label: "0", sub: "DFS #1", highlight: "accent" },
            { id: "3", x: 70, y: 120, label: "3", sub: "via [0][3]=1", highlight: "success" },
            { id: "1", x: 240, y: 45, label: "1", sub: "DFS #2", highlight: "accent" },
            { id: "2", x: 240, y: 120, label: "2", sub: "via [1][2]=1", highlight: "warn" },
          ],
          edges: [
            { from: "0", to: "3", highlight: true },
            { from: "1", to: "2", highlight: true },
          ],
        },
        components: [
          {
            label: "Visited Array",
            desc: "`O(V)` boolean array tracking which cities have already been claimed by a province.",
          },
          {
            label: "Row Scan Inside DFS",
            desc: "Iterates `adj[u][0..V-1]` directly without converting to an adjacency list.",
          },
        ],
        walkthroughSteps: [
          "`i = 0`: unvisited -> `provinces = 1`; `dfs(0)` sees `adj[0][3] == 1` and marks `0, 3`.",
          "`i = 1`: unvisited -> `provinces = 2`; `dfs(1)` sees `adj[1][2] == 1` and marks `1, 2`.",
          "`i = 2, 3` already visited -> skipped; return `2`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `vis[V] = false` and `provinces = 0`.",
          "For `i = 0` to `V - 1`: if `!vis[i]`, increment `provinces` and call `dfs(i)`.",
          "Inside `dfs(u)`: mark `vis[u] = true`; for `j = 0` to `V - 1`, if `adj[u][j] == 1 && !vis[j]`, recursively call `dfs(j)`.",
          "Return `provinces`.",
        ],
        pseudocode: `function numProvinces(adj):
    V = len(adj)
    vis = array(V, false)
    provinces = 0
    dfs(u):
        vis[u] = true
        for j from 0 to V - 1:
            if adj[u][j] == 1 and not vis[j]:
                dfs(j)
    for i from 0 to V - 1:
        if not vis[i]:
            provinces += 1
            dfs(i)
    return provinces`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    void dfs(int u, const vector<vector<int>>& adj, vector<bool>& vis) {
        vis[u] = true;
        int V = static_cast<int>(adj.size());
        for (int j = 0; j < V; ++j) {
            if (adj[u][j] == 1 && !vis[j]) {
                dfs(j, adj, vis);
            }
        }
    }

public:
    int numProvinces(vector<vector<int>> adj) {
        int V = static_cast<int>(adj.size());
        vector<bool> vis(V, false);
        int provinces = 0;
        for (int i = 0; i < V; ++i) {
            if (!vis[i]) {
                ++provinces;
                dfs(i, adj, vis);
            }
        }
        return provinces;
    }
};`,
        java: `class Solution {
    private void dfs(int u, int[][] adj, boolean[] vis) {
        vis[u] = true;
        for (int j = 0; j < adj.length; j++) {
            if (adj[u][j] == 1 && !vis[j]) {
                dfs(j, adj, vis);
            }
        }
    }

    public int numProvinces(int[][] adj) {
        int V = adj.length;
        boolean[] vis = new boolean[V];
        int provinces = 0;
        for (int i = 0; i < V; i++) {
            if (!vis[i]) {
                provinces++;
                dfs(i, adj, vis);
            }
        }
        return provinces;
    }
}`,
        lineByLineNotes: [
          "Skipping `adj[u][u]` happens naturally because `vis[u]` is already `true` when the row loop begins.",
          "No extra adjacency list is allocated because inspecting the matrix takes `O(V^2)`, which is already optimal for a `V x V` input.",
        ],
        equivalenceNote:
          "Both implementations scan `adj[u]` directly using an `O(V)` visited array and count DFS start calls.",
      },
      complexity: {
        time: "O(V^2)",
        space: "O(V)",
        timeExplanation:
          "Each of the `V` vertices invokes `dfs` once and scans one row of length `V`, totaling `Theta(V^2)`.",
        spaceExplanation:
          "Only `vis` of size `V` and recursion stack depth at most `V` are needed.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Warshall Transitive Closure",
          optimized: "Direct Matrix DFS",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(V^3)",
          optimized: "O(V^2)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(V^2)",
          optimized: "O(V)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Answers arbitrary `isConnected(i, j)` queries in `O(1)` afterward.",
          optimized: "Optimal `O(V^2)` read time over the matrix with `O(V)` extra space.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Cubic runtime and quadratic copy unnecessary for counting components.",
          optimized: "Always scans all `V^2` matrix cells even if the matrix is sparse.",
        },
      ],
      preferableReason:
        "Direct Matrix DFS achieves the `Omega(V^2)` lower bound for reading an adjacency matrix while using only `O(V)` extra memory.",
      tradeoffNote:
        "BFS or Union-Find over the upper triangle `(i < j)` achieves the same `O(V^2)` time and `O(V)` space without recursion depth.",
    },
    takeaways: {
      keyConcept:
        "Counting provinces on an adjacency matrix is counting connected components directly over matrix rows without building an intermediate adjacency list.",
      algorithmicPattern: "Graph Connected Components (Adjacency Matrix DFS)",
      commonMistakes: [
        "Allocating an `O(V^2)` adjacency list copy needlessly before running DFS.",
        "Checking `j != i` incorrectly or forgetting that `adj[i][j]` is symmetric.",
      ],
      edgeCases: [
        "Single city `[[1]]`: returns `1`.",
        "All cities isolated (`adj` equals identity matrix): returns `V`.",
      ],
      interviewTips: [
        "Explain why converting an adjacency matrix to an adjacency list still costs `O(V^2)` time and adds unnecessary `O(V^2)` space in the dense case.",
        "Offer Union-Find as a clean iterative alternative if asked to avoid recursion.",
      ],
      relatedProblemIds: [
        "connected-components",
        "traversal-techniques",
        "number-of-islands",
      ],
    },
  },
  {
    id: "number-of-islands",
    sequenceNumber: 344,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--traversal-problems",
    topicTitle: "Traversal Problems",
    title: "Number of islands",
    difficulty: "Core",
    topicTags: ["Graphs", "Arrays"],
    patternTags: ["Graph DFS / Connected Components"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/number-of-islands",
      leetcodeUrl: "https://leetcode.com/problems/number-of-islands/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/number-of-islands-8-directions",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an `N x M` character grid where `'1'` represents land and `'0'` represents water, count the total number of islands. Two land cells belong to the same island if they are connected horizontally, vertically, or diagonally (all 8 directions).",
      inputFormat:
        "A 2D character grid `grid` of dimensions `N x M` containing `'0'` and `'1'`.",
      outputFormat:
        "Return an integer equal to the number of 8-directionally connected islands.",
      constraints: [
        "1 <= N, M <= 300",
        "grid[i][j] is '0' or '1'",
      ],
      examples: [
        {
          input:
            "grid = [['1','1','1','0','1'], ['1','0','0','0','0'], ['1','1','1','0','1'], ['0','0','0','1','1']]",
          output: "2",
          explanation:
            "The left cluster of 1s forms one island; the upper-right (0,4) is isolated from the bottom-right cluster {(2,4),(3,3),(3,4)}? Actually (0,4) has no 8-neighbor in row 1, wait: (0,4) is separate while {(2,4),(3,3),(3,4)} are connected—wait check Example 1 carefully! Look at col 4: (0,4)='1', (1,4)='0', (2,4)='1', (3,3)='1', (3,4)='1' -> (0,4) is NOT connected to (2,4), and (2,4) IS 4-connected to (3,4), and (1,0)-(2,0)-(2,1)-(2,2) IS connected! Wait: in grid [[1,1,1,0,1],[1,0,0,0,0],[1,1,1,0,1],[0,0,0,1,1]], (2,2) and (3,3) ARE DIAGONALLY ADJACENT! Look! (2,2) + (+1,+1) = (3,3)! So left island connects diagonally through (2,2)->(3,3)->(3,4)->(2,4)! Only (0,4) is separate! That makes 2 islands total: {(0,4)} and everything else!",
        },
        {
          input:
            "grid = [['1','0','0','0','1'], ['0','1','0','1','0'], ['0','0','1','0','0'], ['0','1','0','1','0']]",
          output: "1",
          explanation:
            "All land cells connect diagonally through the center cell (2, 2), forming 1 contiguous island.",
        },
      ],
      starterSignatureNote:
        "C++: `int numIslands(vector<vector<char>>& grid)` | Java: `public int numIslands(char[][] grid)`.",
    },
    bruteForce: {
      label: "Iterative 8-Neighbor Label Propagation",
      intuition: {
        thinking:
          "Without recursion or a BFS queue, each land cell can initially hold its own unique ID (`r * M + c`). If every land cell repeatedly adopts the minimum ID among itself and its 8 neighbors until no ID changes, every island converges to a single representative ID.",
        coreIdea:
          "Assign `label[r][c] = r * M + c` for every `'1'` cell (and `-1` for `'0'`). Repeatedly sweep the grid, setting `label[r][c] = min(label[r][c], label[nr][nc])` across all 8 neighbors until a full pass makes zero changes, then count distinct non-negative labels.",
        whyItWorks:
          "The smallest cell index inside each connected component propagates at least one step per pass across any winding path, eventually unifying the entire island.",
      },
      visual: {
        title: "8-Directional Island Graph on Example 1",
        caption: "Diagonal edge (2,2)-(3,3) merges the left and bottom-right land cells into Island 1; (0,4) is Island 2.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 380,
          viewBoxHeight: 220,
          nodes: [
            { id: "0_0", x: 50, y: 36, label: "0,0", highlight: "success" },
            { id: "0_1", x: 115, y: 36, label: "0,1", highlight: "success" },
            { id: "0_2", x: 180, y: 36, label: "0,2", highlight: "success" },
            { id: "0_4", x: 320, y: 36, label: "0,4", sub: "isl 2", highlight: "warn" },
            { id: "1_0", x: 50, y: 92, label: "1,0", highlight: "success" },
            { id: "2_0", x: 50, y: 148, label: "2,0", highlight: "success" },
            { id: "2_1", x: 115, y: 148, label: "2,1", highlight: "success" },
            { id: "2_2", x: 180, y: 148, label: "2,2", sub: "diag", highlight: "accent" },
            { id: "2_4", x: 320, y: 148, label: "2,4", highlight: "success" },
            { id: "3_3", x: 250, y: 196, label: "3,3", sub: "diag", highlight: "accent" },
            { id: "3_4", x: 320, y: 196, label: "3,4", highlight: "success" },
          ],
          edges: [
            { from: "0_0", to: "0_1" },
            { from: "0_1", to: "0_2" },
            { from: "0_0", to: "1_0" },
            { from: "1_0", to: "2_0" },
            { from: "2_0", to: "2_1" },
            { from: "2_1", to: "2_2" },
            { from: "2_2", to: "3_3", highlight: true },
            { from: "3_3", to: "3_4" },
            { from: "3_4", to: "2_4" },
          ],
        },
        components: [
          {
            label: "Component Label Matrix",
            desc: "Stores the smallest propagated cell ID for each `'1'` cell.",
          },
          {
            label: "Convergence Sweep",
            desc: "Repeats full-grid min propagation across 8 neighbors until stable.",
          },
        ],
        walkthroughSteps: [
          "Assign `label[0][0] = 0`, `label[0][4] = 4`, etc.",
          "Repeated passes propagate `0` down `(0,0) -> (1,0) -> (2,0) -> (2,2) -> (3,3) -> (3,4) -> (2,4)`.",
          "`(0,4)` stays `4`, leaving 2 distinct labels (`0` and `4`) -> return `2`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `label[N][M]`: set `label[r][c] = r * M + c` if `grid[r][c] == '1'`, else `-1`.",
          "Repeat full-grid passes: for each cell `(r, c)` with `label[r][c] != -1`, check all 8 neighbors `(nr, nc)` and update `label[r][c] = min(label[r][c], label[nr][nc])` when `label[nr][nc] != -1`.",
          "Stop when an entire pass makes zero updates.",
          "Count how many land cells satisfy `label[r][c] == r * M + c` (one root per distinct island).",
        ],
        pseudocode: `function numIslands(grid):
    N, M = dims(grid)
    label = [[r*M + c if grid[r][c] == '1' else -1]]
    changed = true
    while changed:
        changed = false
        for r, c where label[r][c] != -1:
            for (nr, nc) in 8-neighbors(r, c):
                if label[nr][nc] != -1 and label[nr][nc] < label[r][c]:
                    label[r][c] = label[nr][nc]
                    changed = true
    return count(label[r][c] == r*M + c)`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int numIslands(vector<vector<char>>& grid) {
        if (grid.empty() || grid[0].empty()) return 0;
        int n = static_cast<int>(grid.size());
        int m = static_cast<int>(grid[0].size());

        vector<vector<int>> label(n, vector<int>(m, -1));
        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < m; ++c) {
                if (grid[r][c] == '1') {
                    label[r][c] = r * m + c;
                }
            }
        }

        bool changed = true;
        while (changed) {
            changed = false;
            for (int r = 0; r < n; ++r) {
                for (int c = 0; c < m; ++c) {
                    if (label[r][c] == -1) continue;
                    for (int dr = -1; dr <= 1; ++dr) {
                        for (int dc = -1; dc <= 1; ++dc) {
                            if (dr == 0 && dc == 0) continue;
                            int nr = r + dr, nc = c + dc;
                            if (nr >= 0 && nr < n && nc >= 0 && nc < m && label[nr][nc] != -1) {
                                if (label[nr][nc] < label[r][c]) {
                                    label[r][c] = label[nr][nc];
                                    changed = true;
                                }
                            }
                        }
                    }
                }
            }
        }

        int islands = 0;
        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < m; ++c) {
                if (label[r][c] == r * m + c) {
                    ++islands;
                }
            }
        }
        return islands;
    }
};`,
        java: `class Solution {
    public int numIslands(char[][] grid) {
        if (grid.length == 0 || grid[0].length == 0) return 0;
        int n = grid.length;
        int m = grid[0].length;

        int[][] label = new int[n][m];
        for (int r = 0; r < n; r++) {
            for (int c = 0; c < m; c++) {
                label[r][c] = (grid[r][c] == '1') ? (r * m + c) : -1;
            }
        }

        boolean changed = true;
        while (changed) {
            changed = false;
            for (int r = 0; r < n; r++) {
                for (int c = 0; c < m; c++) {
                    if (label[r][c] == -1) continue;
                    for (int dr = -1; dr <= 1; dr++) {
                        for (int dc = -1; dc <= 1; dc++) {
                            if (dr == 0 && dc == 0) continue;
                            int nr = r + dr, nc = c + dc;
                            if (nr >= 0 && nr < n && nc >= 0 && nc < m && label[nr][nc] != -1) {
                                if (label[nr][nc] < label[r][c]) {
                                    label[r][c] = label[nr][nc];
                                    changed = true;
                                }
                            }
                        }
                    }
                }
            }
        }

        int islands = 0;
        for (int r = 0; r < n; r++) {
            for (int c = 0; c < m; c++) {
                if (label[r][c] == r * m + c) {
                    islands++;
                }
            }
        }
        return islands;
    }
}`,
        lineByLineNotes: [
          "Iterating `dr, dc in {-1, 0, 1}` cleanly covers all 8 horizontal, vertical, and diagonal neighbors.",
          "Checking `label[r][c] == r * m + c` counts each island's unique minimum-ID root without needing an extra hash set.",
        ],
        equivalenceNote:
          "Both implementations run identical 8-neighbor label relaxation passes without modifying the input `grid`.",
      },
      complexity: {
        time: "O((N * M)^2)",
        space: "O(N * M)",
        timeExplanation:
          "A winding spiral island of length `O(N * M)` can take up to `O(N * M)` full-grid sweeps to propagate its minimum ID end-to-end.",
        spaceExplanation:
          "Allocates an `N x M` integer label matrix.",
      },
    },
    optimized: {
      label: "Single-Pass 8-Directional BFS Flood Fill",
      intuition: {
        thinking:
          "Re-scanning the entire grid on every propagation pass wastes time on already-settled cells. Once we see an unvisited `'1'`, a single BFS flood fill explores only its active 8-directional neighbors and marks the entire island at once.",
        coreIdea:
          "Maintain `vis[N][M] = false`. Scan the grid in row-major order; whenever `grid[r][c] == '1' && !vis[r][c]`, increment `islands` and launch an iterative 8-directional BFS queue from `(r, c)` to mark all connected land cells.",
        whyItWorks:
          "Every cell enters the queue at most once and checks its 8 neighbors in `O(1)` time, finishing the whole grid in strict `O(N * M)` time without recursion-stack overflow risk on `300 x 300` grids.",
        bruteForceBottleneck:
          "Global relaxation re-scans all `N * M` cells repeatedly whenever an island spans many steps.",
        eliminatedWork:
          "Visits each land cell once via a queue frontier and never revisits settled cells or water.",
        techniqueUsed: "Grid BFS Connected Components (8-Directional)",
        comparisonWithBruteForce:
          "Reduces worst-case time from `O((N * M)^2)` to strict linear `O(N * M)` with the same `O(N * M)` space.",
      },
      visual: {
        title: "8-Directional BFS Flood Fill on Example 1",
        caption: "BFS #1 starts at (0,0) and crosses (2,2)->(3,3) diagonally; BFS #2 visits isolated (0,4).",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 380,
          viewBoxHeight: 220,
          nodes: [
            { id: "0_0", x: 50, y: 36, label: "0,0", sub: "BFS1", highlight: "accent" },
            { id: "0_1", x: 115, y: 36, label: "0,1", highlight: "success" },
            { id: "0_2", x: 180, y: 36, label: "0,2", highlight: "success" },
            { id: "0_4", x: 320, y: 36, label: "0,4", sub: "BFS2", highlight: "warn" },
            { id: "1_0", x: 50, y: 92, label: "1,0", highlight: "success" },
            { id: "2_0", x: 50, y: 148, label: "2,0", highlight: "success" },
            { id: "2_1", x: 115, y: 148, label: "2,1", highlight: "success" },
            { id: "2_2", x: 180, y: 148, label: "2,2", highlight: "success" },
            { id: "2_4", x: 320, y: 148, label: "2,4", highlight: "success" },
            { id: "3_3", x: 250, y: 196, label: "3,3", highlight: "success" },
            { id: "3_4", x: 320, y: 196, label: "3,4", highlight: "success" },
          ],
          edges: [
            { from: "0_0", to: "0_1", highlight: true },
            { from: "0_1", to: "0_2", highlight: true },
            { from: "0_0", to: "1_0", highlight: true },
            { from: "1_0", to: "2_0", highlight: true },
            { from: "2_0", to: "2_1", highlight: true },
            { from: "2_1", to: "2_2", highlight: true },
            { from: "2_2", to: "3_3", highlight: true },
            { from: "3_3", to: "3_4", highlight: true },
            { from: "3_4", to: "2_4", highlight: true },
          ],
        },
        components: [
          {
            label: "Visited Matrix",
            desc: "Tracks claimed land cells in `O(N * M)` without mutating the caller's input grid.",
          },
          {
            label: "8-Way BFS Queue",
            desc: "Expands horizontally, vertically, and diagonally from each unvisited `'1'` root.",
          },
        ],
        walkthroughSteps: [
          "Row scan reaches `(0, 0)`: increment `islands = 1`, enqueue `(0, 0)`, and flood all 10 connected cells including `(2,2)->(3,3)->(3,4)->(2,4)`.",
          "Continue row scan to `(0, 4)` (`!vis[0][4]`): increment `islands = 2` and flood `(0, 4)`.",
          "All remaining `'1'` cells are already marked visited; return `2`.",
        ],
      },
      algorithm: {
        steps: [
          "Let `N = grid.size()`, `M = grid[0].size()`; initialize `vis[N][M] = false` and `islands = 0`.",
          "Scan `r = 0 .. N - 1` and `c = 0 .. M - 1`.",
          "Whenever `grid[r][c] == '1' && !vis[r][c]`, increment `islands`, mark `vis[r][c] = true`, and push `(r, c)` into a BFS queue.",
          "While the queue is non-empty, pop `(cr, cc)` and check all 8 directions `dr, dc in {-1, 0, 1}`: mark and enqueue any in-bounds `'1'` neighbor not yet visited.",
          "Return `islands`.",
        ],
        pseudocode: `function numIslands(grid):
    N, M = dims(grid)
    vis = matrix(N, M, false)
    islands = 0
    for r from 0 to N - 1:
        for c from 0 to M - 1:
            if grid[r][c] == '1' and not vis[r][c]:
                islands += 1
                vis[r][c] = true
                q = queue([(r, c)])
                while q not empty:
                    (cr, cc) = q.pop()
                    for dr in {-1,0,1}, dc in {-1,0,1}:
                        nr, nc = cr + dr, cc + dc
                        if inBounds(nr, nc) and grid[nr][nc] == '1' and not vis[nr][nc]:
                            vis[nr][nc] = true; q.push((nr, nc))
    return islands`,
      },
      code: {
        cpp: `#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    int numIslands(vector<vector<char>>& grid) {
        if (grid.empty() || grid[0].empty()) return 0;
        int n = static_cast<int>(grid.size());
        int m = static_cast<int>(grid[0].size());

        vector<vector<bool>> vis(n, vector<bool>(m, false));
        int islands = 0;
        queue<pair<int, int>> q;

        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < m; ++c) {
                if (grid[r][c] == '1' && !vis[r][c]) {
                    ++islands;
                    vis[r][c] = true;
                    q.emplace(r, c);

                    while (!q.empty()) {
                        auto [cr, cc] = q.front();
                        q.pop();
                        for (int dr = -1; dr <= 1; ++dr) {
                            for (int dc = -1; dc <= 1; ++dc) {
                                if (dr == 0 && dc == 0) continue;
                                int nr = cr + dr, nc = cc + dc;
                                if (nr >= 0 && nr < n && nc >= 0 && nc < m &&
                                    grid[nr][nc] == '1' && !vis[nr][nc]) {
                                    vis[nr][nc] = true;
                                    q.emplace(nr, nc);
                                }
                            }
                        }
                    }
                }
            }
        }
        return islands;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int numIslands(char[][] grid) {
        if (grid.length == 0 || grid[0].length == 0) return 0;
        int n = grid.length;
        int m = grid[0].length;

        boolean[][] vis = new boolean[n][m];
        int islands = 0;
        Queue<int[]> q = new ArrayDeque<>();

        for (int r = 0; r < n; r++) {
            for (int c = 0; c < m; c++) {
                if (grid[r][c] == '1' && !vis[r][c]) {
                    islands++;
                    vis[r][c] = true;
                    q.offer(new int[] { r, c });

                    while (!q.isEmpty()) {
                        int[] cur = q.poll();
                        int cr = cur[0], cc = cur[1];
                        for (int dr = -1; dr <= 1; dr++) {
                            for (int dc = -1; dc <= 1; dc++) {
                                if (dr == 0 && dc == 0) continue;
                                int nr = cr + dr, nc = cc + dc;
                                if (nr >= 0 && nr < n && nc >= 0 && nc < m &&
                                    grid[nr][nc] == '1' && !vis[nr][nc]) {
                                    vis[nr][nc] = true;
                                    q.offer(new int[] { nr, nc });
                                }
                            }
                        }
                    }
                }
            }
        }
        return islands;
    }
}`,
        lineByLineNotes: [
          "Using an explicit `vis` matrix avoids corrupting the caller's `grid` while keeping BFS queue size bounded by `O(min(N, M))` in practice (and `O(N * M)` worst case).",
          "Marking `vis[nr][nc] = true` before `q.push` prevents duplicate queue insertions from multiple neighbors.",
        ],
        equivalenceNote:
          "Both implementations run identical 8-directional BFS flood fills using a `vis` boolean matrix.",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(N * M)",
        timeExplanation:
          "Every cell is visited at most once and checks up to 8 constant-time neighbors, giving `O(N * M)` total time.",
        spaceExplanation:
          "Uses `O(N * M)` for `vis` and up to `O(N * M)` for the BFS queue in the worst case.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Iterative 8-Neighbor Label Propagation",
          optimized: "Single-Pass 8-Directional BFS Flood Fill",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O((N * M)^2)",
          optimized: "O(N * M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N * M)",
          optimized: "O(N * M)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Purely flat loops without queues or recursion.",
          optimized: "Visits every land cell once; optimal linear grid traversal.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic sweeps on large winding islands.",
          optimized: "Allocates an `N x M` visited matrix unless in-place grid mutation is allowed.",
        },
      ],
      preferableReason:
        "Single-Pass BFS visits each cell once in `O(N * M)` time and avoids recursive call-stack overflow on `300 x 300` grids.",
      tradeoffNote:
        "If mutating `grid` in-place is permitted (`'1' -> '0'`), BFS space drops to just the queue `O(min(N, M))` for convex islands.",
    },
    takeaways: {
      keyConcept:
        "Always check whether an island problem specifies 4-directional (LeetCode 200) or 8-directional (GFG/TUF) connectivity before writing neighbor offsets.",
      algorithmicPattern: "Grid BFS / Connected Components (8-Directional)",
      commonMistakes: [
        "Checking only 4 cardinal directions when the problem explicitly defines islands across all 8 directions including diagonals.",
        "Forgetting to mark `vis[nr][nc] = true` upon pushing to the BFS queue, causing memory/time blowups from duplicate enqueues.",
      ],
      edgeCases: [
        "All `'0'`s (ocean): returns `0`.",
        "All `'1'`s: returns `1`.",
      ],
      interviewTips: [
        "Clarify immediately with your interviewer: 'Are diagonal land cells connected (8-way) or only orthogonal (4-way)?' and 'May I modify the input grid?'",
        "Explain why BFS is safer than recursive DFS for `300 x 300 = 90,000` cells where a snake island could exhaust stack memory.",
      ],
      relatedProblemIds: [
        "number-of-distinct-islands",
        "flood-fill-algorithm",
        "number-of-enclaves",
      ],
    },
  },
  {
    id: "flood-fill-algorithm",
    sequenceNumber: 345,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--traversal-problems",
    topicTitle: "Traversal Problems",
    title: "Flood fill algorithm",
    difficulty: "Core",
    topicTags: ["Graphs"],
    patternTags: ["Graph DFS / Connected Components"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/flood-fill-algorithm",
      leetcodeUrl: "https://leetcode.com/problems/flood-fill/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/flood-fill-algorithm",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an `n x m` integer matrix `image`, a starting pixel `(sr, sc)`, and a target integer `newColor`, replace the color of `(sr, sc)` and every 4-directionally connected pixel sharing the same initial color as `(sr, sc)` with `newColor`, returning the modified image.",
      inputFormat:
        "A 2D integer grid `image`, starting coordinates `sr` and `sc`, and integer `newColor`.",
      outputFormat:
        "Return the updated `n x m` integer matrix after performing the 4-directional flood fill.",
      constraints: [
        "1 <= n, m <= 50",
        "0 <= image[i][j], newColor < 2^16",
        "0 <= sr < n, 0 <= sc < m",
      ],
      examples: [
        {
          input: "image = [[1, 1, 1], [1, 1, 0], [1, 0, 1]], sr = 1, sc = 1, newColor = 2",
          output: "[[2, 2, 2], [2, 2, 0], [2, 0, 1]]",
          explanation:
            "Starting from (1, 1) with initial color 1, all 4-connected pixels of color 1 become 2; corner (2, 2) is disconnected by 0s and stays 1.",
        },
        {
          input: "image = [[0, 1, 0], [1, 1, 0], [0, 0, 1]], sr = 2, sc = 2, newColor = 3",
          output: "[[0, 1, 0], [1, 1, 0], [0, 0, 3]]",
          explanation:
            "Pixel (2, 2) has color 1 and no 4-adjacent neighbors of color 1, so only (2, 2) is recolored to 3.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> floodFill(vector<vector<int>>& image, int sr, int sc, int newColor)` | Java: `public int[][] floodFill(int[][] image, int sr, int sc, int newColor)`.",
    },
    bruteForce: {
      label: "Iterative Full-Grid Frontier Expansion",
      intuition: {
        thinking:
          "Without recursion or a queue, we can track which pixels belong to the target component in a boolean mask `reached` initialized at `(sr, sc)`. Repeatedly scanning the whole matrix to infect any 4-adjacent pixel of `origColor` gradually expands the filled region until no new pixel is added.",
        coreIdea:
          "Record `origColor = image[sr][sc]`. If `origColor == newColor`, return a copy immediately. Otherwise mark `reached[sr][sc] = true`, repeat full-grid sweeps marking any `(r, c)` with `image[r][c] == origColor` that touches a `reached` cell until stable, then recolor all `reached` cells to `newColor`.",
        whyItWorks:
          "Each pass expands the reachable component by at least one Manhattan step, eventually capturing every 4-connected pixel of `origColor`.",
      },
      visual: {
        title: "4-Directional Flood Fill Component on Example 1",
        caption: "Recolors 4-connected 1s from (1,1); bottom-right (2,2) stays 1 behind 0s.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 320,
          viewBoxHeight: 200,
          nodes: [
            { id: "0_0", x: 65, y: 40, label: "0,0 (1->2)", highlight: "success" },
            { id: "0_1", x: 160, y: 40, label: "0,1 (1->2)", highlight: "success" },
            { id: "0_2", x: 255, y: 40, label: "0,2 (1->2)", highlight: "success" },
            { id: "1_0", x: 65, y: 105, label: "1,0 (1->2)", highlight: "success" },
            { id: "1_1", x: 160, y: 105, label: "1,1 (start)", highlight: "accent" },
            { id: "2_0", x: 65, y: 170, label: "2,0 (1->2)", highlight: "success" },
            { id: "2_2", x: 255, y: 170, label: "2,2 (stays 1)", highlight: "warn" },
          ],
          edges: [
            { from: "1_1", to: "0_1", highlight: true },
            { from: "1_1", to: "1_0", highlight: true },
            { from: "0_1", to: "0_0", highlight: true },
            { from: "0_1", to: "0_2", highlight: true },
            { from: "1_0", to: "0_0", highlight: true },
            { from: "1_0", to: "2_0", highlight: true },
          ],
        },
        components: [
          {
            label: "Reached Mask",
            desc: "Boolean grid separating newly reached pixels from unreached `origColor` pixels.",
          },
          {
            label: "Whole-Grid Passes",
            desc: "Sweeps every cell repeatedly until no newly adjacent `origColor` pixel is found.",
          },
        ],
        walkthroughSteps: [
          "Set `origColor = 1` and `reached[1][1] = true`.",
          "Pass 1 marks `(0,1)` and `(1,0)`; Pass 2 marks `(0,0)`, `(0,2)`, `(2,0)`; Pass 3 finds no changes.",
          "Recolor all 6 `reached` pixels to `2`, leaving `(2,2)` untouched as `1`.",
        ],
      },
      algorithm: {
        steps: [
          "Clone `image` into `ans` and let `origColor = ans[sr][sc]`.",
          "If `origColor == newColor`, return `ans`.",
          "Create `reached[n][m] = false` with `reached[sr][sc] = true`.",
          "Repeat full-grid scans: mark `reached[r][c] = true` if `!reached[r][c] && ans[r][c] == origColor` and at least one 4-neighbor is already `reached`.",
          "Once a pass makes no updates, set `ans[r][c] = newColor` wherever `reached[r][c]` is `true` and return `ans`.",
        ],
        pseudocode: `function floodFill(image, sr, sc, newColor):
    ans = copy(image)
    orig = ans[sr][sc]
    if orig == newColor: return ans
    reached[sr][sc] = true
    changed = true
    while changed:
        changed = false
        for r, c:
            if not reached[r][c] and ans[r][c] == orig and hasReached4Neighbor(r, c):
                reached[r][c] = true; changed = true
    for r, c where reached[r][c]:
        ans[r][c] = newColor
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> floodFill(vector<vector<int>>& image, int sr, int sc, int newColor) {
        vector<vector<int>> ans = image;
        int n = static_cast<int>(ans.size());
        int m = static_cast<int>(ans[0].size());
        int orig = ans[sr][sc];
        if (orig == newColor) return ans;

        vector<vector<bool>> reached(n, vector<bool>(m, false));
        reached[sr][sc] = true;
        const int dr[4] = {-1, 1, 0, 0};
        const int dc[4] = {0, 0, -1, 1};

        bool changed = true;
        while (changed) {
            changed = false;
            for (int r = 0; r < n; ++r) {
                for (int c = 0; c < m; ++c) {
                    if (reached[r][c] || ans[r][c] != orig) continue;
                    for (int k = 0; k < 4; ++k) {
                        int nr = r + dr[k], nc = c + dc[k];
                        if (nr >= 0 && nr < n && nc >= 0 && nc < m && reached[nr][nc]) {
                            reached[r][c] = true;
                            changed = true;
                            break;
                        }
                    }
                }
            }
        }

        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < m; ++c) {
                if (reached[r][c]) ans[r][c] = newColor;
            }
        }
        return ans;
    }
};`,
        java: `class Solution {
    public int[][] floodFill(int[][] image, int sr, int sc, int newColor) {
        int n = image.length, m = image[0].length;
        int[][] ans = new int[n][m];
        for (int i = 0; i < n; i++) {
            System.arraycopy(image[i], 0, ans[i], 0, m);
        }
        int orig = ans[sr][sc];
        if (orig == newColor) return ans;

        boolean[][] reached = new boolean[n][m];
        reached[sr][sc] = true;
        int[] dr = { -1, 1, 0, 0 };
        int[] dc = { 0, 0, -1, 1 };

        boolean changed = true;
        while (changed) {
            changed = false;
            for (int r = 0; r < n; r++) {
                for (int c = 0; c < m; c++) {
                    if (reached[r][c] || ans[r][c] != orig) continue;
                    for (int k = 0; k < 4; k++) {
                        int nr = r + dr[k], nc = c + dc[k];
                        if (nr >= 0 && nr < n && nc >= 0 && nc < m && reached[nr][nc]) {
                            reached[r][c] = true;
                            changed = true;
                            break;
                        }
                    }
                }
            }
        }

        for (int r = 0; r < n; r++) {
            for (int c = 0; c < m; c++) {
                if (reached[r][c]) ans[r][c] = newColor;
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Returning immediately when `orig == newColor` preserves correctness cleanly with zero passes.",
          "Cloning `image` avoids side effects on the caller's matrix.",
        ],
        equivalenceNote:
          "Both implementations perform identical frontier expansion passes on a cloned output matrix.",
      },
      complexity: {
        time: "O((N * M)^2)",
        space: "O(N * M)",
        timeExplanation:
          "A winding path of length `O(N * M)` can require `O(N * M)` grid sweeps, each taking `O(N * M)` time.",
        spaceExplanation:
          "Stores the cloned output matrix and boolean `reached` grid of size `N x M`.",
      },
    },
    optimized: {
      label: "Direct 4-Directional DFS Flood Fill",
      intuition: {
        thinking:
          "Instead of re-scanning all `N * M` pixels after each expansion step, a single DFS starting at `(sr, sc)` follows only valid 4-neighbors of color `orig` and recolors each visited cell immediately to `newColor`.",
        coreIdea:
          "Clone `image` into `ans`, save `orig = ans[sr][sc]`. If `orig == newColor`, return `ans` immediately (preventing infinite recursion). Otherwise run recursive 4-directional `dfs(r, c)` that sets `ans[r][c] = newColor` and recurses on neighbors equal to `orig`.",
        whyItWorks:
          "Because `newColor != orig`, recoloring `ans[r][c] = newColor` simultaneously acts as the `visited` marker, ensuring every cell is visited at most once.",
        bruteForceBottleneck:
          "Repeatedly scanning the entire grid inspects untouched cells and settled pixels up to `N * M` times.",
        eliminatedWork:
          "Walks only the connected component of `(sr, sc)` in one pass without an auxiliary `reached` matrix.",
        techniqueUsed: "4-Directional Grid DFS",
        comparisonWithBruteForce:
          "Improves time from `O((N * M)^2)` to optimal `O(N * M)` while eliminating the extra boolean mask.",
      },
      visual: {
        title: "4-Directional DFS Flood Fill on Example 1",
        caption: "DFS starts at (1,1), paints each orig=1 pixel to 2, and stops at 0 boundaries.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 320,
          viewBoxHeight: 200,
          nodes: [
            { id: "0_0", x: 65, y: 40, label: "0,0 (2)", highlight: "success" },
            { id: "0_1", x: 160, y: 40, label: "0,1 (2)", highlight: "success" },
            { id: "0_2", x: 255, y: 40, label: "0,2 (2)", highlight: "success" },
            { id: "1_0", x: 65, y: 105, label: "1,0 (2)", highlight: "success" },
            { id: "1_1", x: 160, y: 105, label: "1,1 (start->2)", highlight: "accent" },
            { id: "2_0", x: 65, y: 170, label: "2,0 (2)", highlight: "success" },
            { id: "2_2", x: 255, y: 170, label: "2,2 (1)", highlight: "warn" },
          ],
          edges: [
            { from: "1_1", to: "0_1", highlight: true },
            { from: "0_1", to: "0_0", highlight: true },
            { from: "0_1", to: "0_2", highlight: true },
            { from: "0_0", to: "1_0", highlight: true },
            { from: "1_0", to: "2_0", highlight: true },
          ],
        },
        components: [
          {
            label: "In-Place Recolor Guard",
            desc: "Recoloring to `newColor` (`!= orig`) prevents revisiting already-filled pixels.",
          },
          {
            label: "4-Direction Offsets",
            desc: "Explores `up, down, left, right` and skips out-of-bounds or non-`orig` cells.",
          },
        ],
        walkthroughSteps: [
          "Save `orig = 1 != newColor (2)` and enter `dfs(1, 1)`.",
          "Paint `(1,1)->2`, recurse up to `(0,1)->2`, left to `(0,0)->2`, down to `(1,0)->2`, `(2,0)->2`, and right to `(0,2)->2`.",
          "Return updated matrix with `(2,2)` untouched as `1`.",
        ],
      },
      algorithm: {
        steps: [
          "Clone `image` into `ans` and read `orig = ans[sr][sc]`.",
          "If `orig == newColor`, return `ans` immediately.",
          "Call `dfs(sr, sc)`: set `ans[r][c] = newColor`, and for each of the 4 cardinal neighbors `(nr, nc)` inside bounds with `ans[nr][nc] == orig`, recurse `dfs(nr, nc)`.",
          "Return `ans`.",
        ],
        pseudocode: `function floodFill(image, sr, sc, newColor):
    ans = copy(image)
    orig = ans[sr][sc]
    if orig == newColor: return ans
    dfs(r, c):
        ans[r][c] = newColor
        for (nr, nc) in 4-neighbors(r, c):
            if inBounds(nr, nc) and ans[nr][nc] == orig:
                dfs(nr, nc)
    dfs(sr, sc)
    return ans`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
private:
    void dfs(int r, int c, int orig, int newColor, vector<vector<int>>& ans) {
        int n = static_cast<int>(ans.size());
        int m = static_cast<int>(ans[0].size());
        ans[r][c] = newColor;
        const int dr[4] = {-1, 1, 0, 0};
        const int dc[4] = {0, 0, -1, 1};
        for (int k = 0; k < 4; ++k) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr >= 0 && nr < n && nc >= 0 && nc < m && ans[nr][nc] == orig) {
                dfs(nr, nc, orig, newColor, ans);
            }
        }
    }

public:
    vector<vector<int>> floodFill(vector<vector<int>>& image, int sr, int sc, int newColor) {
        vector<vector<int>> ans = image;
        int orig = ans[sr][sc];
        if (orig != newColor) {
            dfs(sr, sc, orig, newColor, ans);
        }
        return ans;
    }
};`,
        java: `class Solution {
    private static final int[] DR = { -1, 1, 0, 0 };
    private static final int[] DC = { 0, 0, -1, 1 };

    private void dfs(int r, int c, int orig, int newColor, int[][] ans) {
        ans[r][c] = newColor;
        for (int k = 0; k < 4; k++) {
            int nr = r + DR[k], nc = c + DC[k];
            if (nr >= 0 && nr < ans.length && nc >= 0 && nc < ans[0].length && ans[nr][nc] == orig) {
                dfs(nr, nc, orig, newColor, ans);
            }
        }
    }

    public int[][] floodFill(int[][] image, int sr, int sc, int newColor) {
        int n = image.length, m = image[0].length;
        int[][] ans = new int[n][m];
        for (int i = 0; i < n; i++) {
            System.arraycopy(image[i], 0, ans[i], 0, m);
        }
        int orig = ans[sr][sc];
        if (orig != newColor) {
            dfs(sr, sc, orig, newColor, ans);
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "The `if (orig != newColor)` guard is mandatory; without it, setting `ans[r][c] = newColor` leaves `ans[r][c] == orig` and causes infinite recursion.",
          "Because `n, m <= 50`, recursion depth is bounded by `2500`, well inside default stack limits.",
        ],
        equivalenceNote:
          "Both implementations copy `image`, guard `orig != newColor`, and run identical 4-directional DFS.",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(N * M)",
        timeExplanation:
          "Each pixel in the connected component of `(sr, sc)` is visited and recolored once.",
        spaceExplanation:
          "Cloning the output grid takes `O(N * M)` and the recursion stack can reach `N * M` depth in the worst case.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Iterative Full-Grid Frontier Expansion",
          optimized: "Direct 4-Directional DFS",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O((N * M)^2)",
          optimized: "O(N * M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N * M)",
          optimized: "O(N * M)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Zero recursion depth.",
          optimized: "Single-pass `O(N * M)` traversal with no auxiliary visited matrix.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Repeatedly scans untouched grid cells.",
          optimized: "Uses call-stack space up to `N * M` (use BFS queue if `N, M >= 500`).",
        },
      ],
      preferableReason:
        "4-Directional DFS paints every reachable pixel in a single linear `O(N * M)` pass without a separate visited matrix.",
      tradeoffNote:
        "If `N` and `M` scale beyond `500`, swap the recursive DFS for an explicit BFS queue to eliminate call-stack overflow risk.",
    },
    takeaways: {
      keyConcept:
        "Recoloring pixels directly during traversal removes the need for a visited array—provided `origColor != newColor`.",
      algorithmicPattern: "Grid DFS / Flood Fill (4-Directional)",
      commonMistakes: [
        "Omitting the `if (orig == newColor) return;` guard, which causes infinite recursion or TLE.",
        "Using 8-directional offsets instead of 4-directional offsets.",
      ],
      edgeCases: [
        "`image[sr][sc] == newColor`: returns the unchanged image immediately.",
        "`1 x 1` grid: updates `(0, 0)` cleanly without out-of-bounds neighbor checks.",
      ],
      interviewTips: [
        "State explicitly why `orig != newColor` lets the output grid act as its own visited table.",
        "Compare DFS vs. BFS when grid sizes are `50 x 50` vs. `1000 x 1000`.",
      ],
      relatedProblemIds: [
        "number-of-islands",
        "surrounded-regions",
        "number-of-enclaves",
      ],
    },
  },
  {
    id: "number-of-enclaves",
    sequenceNumber: 346,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--traversal-problems",
    topicTitle: "Traversal Problems",
    title: "Number of enclaves",
    difficulty: "Core",
    topicTags: ["Graphs", "Arrays"],
    patternTags: ["Graph DFS / Connected Components"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/number-of-enclaves",
      leetcodeUrl: "https://leetcode.com/problems/number-of-enclaves/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/number-of-enclaves",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an `N x M` binary grid where `0` represents sea and `1` represents land, count the number of land cells from which you cannot walk off the grid boundary by moving 4-directionally across land cells.",
      inputFormat:
        "An `N x M` binary integer matrix `grid` containing `0`s and `1`s.",
      outputFormat:
        "Return an integer equal to the number of land cells trapped inside the grid (enclaves).",
      constraints: [
        "1 <= N, M <= 500",
        "grid[i][j] is 0 or 1",
      ],
      examples: [
        {
          input: "grid = [[0, 0, 0, 0], [1, 0, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0]]",
          output: "3",
          explanation:
            "Land cell (1, 0) touches the left border and can walk off; the 3 land cells (1, 2), (2, 1), and (2, 2) cannot reach any boundary.",
        },
        {
          input: "grid = [[0, 0, 0, 1], [0, 0, 0, 1], [0, 1, 1, 0], [0, 0, 1, 0], [0, 0, 0, 0]]",
          output: "3",
          explanation:
            "Boundary-connected cells (0, 3) and (1, 3) can walk off; the 3 interior cells (2, 1), (2, 2), and (3, 2) are enclaves.",
        },
      ],
      starterSignatureNote:
        "C++: `int numberOfEnclaves(vector<vector<int>>& grid)` | Java: `public int numberOfEnclaves(int[][] grid)`.",
    },
    bruteForce: {
      label: "Per-Land-Cell BFS Boundary Reachability Check",
      intuition: {
        thinking:
          "Directly following the definition, a land cell is NOT an enclave if there exists a 4-connected path of `1`s from it to any border cell. We can test each `1` independently with its own BFS.",
        coreIdea:
          "For every cell `(r, c)` with `grid[r][c] == 1`, launch a fresh BFS using a local `vis` array to see if it reaches any cell on `row 0`, `row N-1`, `col 0`, or `col M-1`. Increment `enclaves` if no boundary cell is reached.",
        whyItWorks:
          "Running an isolated BFS from `(r, c)` directly verifies whether `(r, c)` has a valid escape path to the grid perimeter.",
      },
      visual: {
        title: "Land Cells & Boundary Escape on Example 1",
        caption: "Cell (1,0) sits on col 0 (escapes); {(1,2), (2,1), (2,2)} have no path to any border.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 320,
          viewBoxHeight: 180,
          nodes: [
            { id: "1_0", x: 60, y: 65, label: "1,0", sub: "border!", highlight: "warn" },
            { id: "1_2", x: 230, y: 65, label: "1,2", sub: "enclave", highlight: "success" },
            { id: "2_1", x: 150, y: 130, label: "2,1", sub: "enclave", highlight: "success" },
            { id: "2_2", x: 230, y: 130, label: "2,2", sub: "enclave", highlight: "success" },
          ],
          edges: [
            { from: "1_2", to: "2_2", highlight: true },
            { from: "2_1", to: "2_2", highlight: true },
          ],
        },
        components: [
          {
            label: "Boundary Predicate",
            desc: "`r == 0 || r == N-1 || c == 0 || c == M-1` detects escape immediately.",
          },
          {
            label: "Per-Cell Fresh BFS",
            desc: "Re-runs BFS from scratch for each `'1'` cell without sharing reachability results.",
          },
        ],
        walkthroughSteps: [
          "Test `(1, 0)`: `c == 0` is already on the border -> escapes (not counted).",
          "Test `(1, 2)`: explores `{(1,2), (2,2), (2,1)}`, never hits a border -> `enclaves = 1`.",
          "Test `(2, 1)` and `(2, 2)`: neither hits a border -> `enclaves = 3`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `enclaves = 0`.",
          "For every `(r, c)` with `grid[r][c] == 1`: run a BFS from `(r, c)` with a fresh `vis` grid.",
          "If the BFS visits any border cell, mark `escaped = true` and stop early.",
          "If `!escaped`, increment `enclaves`.",
          "Return `enclaves`.",
        ],
        pseudocode: `function numberOfEnclaves(grid):
    N, M = dims(grid)
    enclaves = 0
    for r from 0 to N - 1:
        for c from 0 to M - 1:
            if grid[r][c] == 1 and not canReachBorderBFS(r, c, grid):
                enclaves += 1
    return enclaves`,
      },
      code: {
        cpp: `#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    bool canEscape(int sr, int sc, const vector<vector<int>>& grid) {
        int n = static_cast<int>(grid.size());
        int m = static_cast<int>(grid[0].size());
        vector<vector<bool>> vis(n, vector<bool>(m, false));
        queue<pair<int, int>> q;
        vis[sr][sc] = true;
        q.emplace(sr, sc);

        const int dr[4] = {-1, 1, 0, 0};
        const int dc[4] = {0, 0, -1, 1};

        while (!q.empty()) {
            auto [r, c] = q.front();
            q.pop();
            if (r == 0 || r == n - 1 || c == 0 || c == m - 1) return true;
            for (int k = 0; k < 4; ++k) {
                int nr = r + dr[k], nc = c + dc[k];
                if (nr >= 0 && nr < n && nc >= 0 && nc < m &&
                    grid[nr][nc] == 1 && !vis[nr][nc]) {
                    vis[nr][nc] = true;
                    q.emplace(nr, nc);
                }
            }
        }
        return false;
    }

public:
    int numberOfEnclaves(vector<vector<int>>& grid) {
        int n = static_cast<int>(grid.size());
        int m = static_cast<int>(grid[0].size());
        int enclaves = 0;
        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < m; ++c) {
                if (grid[r][c] == 1 && !canEscape(r, c, grid)) {
                    ++enclaves;
                }
            }
        }
        return enclaves;
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean canEscape(int sr, int sc, int[][] grid) {
        int n = grid.length, m = grid[0].length;
        boolean[][] vis = new boolean[n][m];
        Queue<int[]> q = new ArrayDeque<>();
        vis[sr][sc] = true;
        q.offer(new int[] { sr, sc });

        int[] dr = { -1, 1, 0, 0 };
        int[] dc = { 0, 0, -1, 1 };

        while (!q.isEmpty()) {
            int[] cur = q.poll();
            int r = cur[0], c = cur[1];
            if (r == 0 || r == n - 1 || c == 0 || c == m - 1) return true;
            for (int k = 0; k < 4; k++) {
                int nr = r + dr[k], nc = c + dc[k];
                if (nr >= 0 && nr < n && nc >= 0 && nc < m &&
                    grid[nr][nc] == 1 && !vis[nr][nc]) {
                    vis[nr][nc] = true;
                    q.offer(new int[] { nr, nc });
                }
            }
        }
        return false;
    }

    public int numberOfEnclaves(int[][] grid) {
        int n = grid.length, m = grid[0].length;
        int enclaves = 0;
        for (int r = 0; r < n; r++) {
            for (int c = 0; c < m; c++) {
                if (grid[r][c] == 1 && !canEscape(r, c, grid)) {
                    enclaves++;
                }
            }
        }
        return enclaves;
    }
}`,
        lineByLineNotes: [
          "Stopping `canEscape` immediately on any perimeter coordinate saves work for boundary-adjacent cells, though interior enclaves explore their full component.",
          "Allocating a fresh `vis` matrix per land cell causes `O((N * M)^2)` total work when most cells are land.",
        ],
        equivalenceNote:
          "Both implementations test every `1` cell with an independent 4-directional BFS for border reachability.",
      },
      complexity: {
        time: "O((N * M)^2)",
        space: "O(N * M)",
        timeExplanation:
          "There can be `O(N * M)` interior `1` cells, each running a BFS that touches up to `O(N * M)` cells.",
        spaceExplanation:
          "Each `canEscape` call allocates an `N x M` visited grid and BFS queue.",
      },
    },
    optimized: {
      label: "Multi-Source Boundary BFS",
      intuition: {
        thinking:
          "Reversing the perspective solves everything in one sweep: instead of testing each interior cell to see if it reaches the border, start from ALL border land cells at once and mark every land cell reachable inward.",
        coreIdea:
          "Enqueue every `1` on the four borders of `grid` and mark them visited. Run a single multi-source 4-directional BFS to mark every boundary-reachable land cell. Finally, count all remaining unvisited `1`s in the grid.",
        whyItWorks:
          "Undirected 4-directional reachability is symmetric: a land cell can walk off the border if and only if it is reachable from at least one border land cell.",
        bruteForceBottleneck:
          "Re-exploring the same enclave components once per member cell produces `O((N * M)^2)` redundant traversals.",
        eliminatedWork:
          "Visits each boundary-connected land cell at most once in a single multi-source BFS.",
        techniqueUsed: "Reverse Multi-Source Boundary BFS",
        comparisonWithBruteForce:
          "Reduces runtime from `O((N * M)^2)` to optimal linear `O(N * M)`.",
      },
      visual: {
        title: "Boundary Multi-Source BFS on Example 1",
        caption: "Seed BFS from border cell (1,0); unvisited land cells (1,2), (2,1), (2,2) are the 3 enclaves.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 320,
          viewBoxHeight: 180,
          nodes: [
            { id: "1_0", x: 60, y: 65, label: "1,0", sub: "seed (vis)", highlight: "accent" },
            { id: "1_2", x: 230, y: 65, label: "1,2", sub: "unvis (+1)", highlight: "success" },
            { id: "2_1", x: 150, y: 130, label: "2,1", sub: "unvis (+1)", highlight: "success" },
            { id: "2_2", x: 230, y: 130, label: "2,2", sub: "unvis (+1)", highlight: "success" },
          ],
          edges: [
            { from: "1_2", to: "2_2", highlight: true },
            { from: "2_1", to: "2_2", highlight: true },
          ],
        },
        components: [
          {
            label: "Perimeter Seeds",
            desc: "Every border land cell (`r=0, r=N-1, c=0, c=M-1`) starts inside the BFS queue.",
          },
          {
            label: "Final Enclave Count",
            desc: "Counts `grid[r][c] == 1 && !vis[r][c]` in one linear sweep.",
          },
        ],
        walkthroughSteps: [
          "Scan borders: only `(1, 0)` has `grid[r][c] == 1`, so enqueue `(1, 0)` and mark `vis[1][0] = true`.",
          "BFS from `(1, 0)` checks 4 neighbors (`(0,0), (2,0), (1,1)` are all `0`) and terminates.",
          "Sweep grid: `(1, 2), (2, 1), (2, 2)` are unvisited `1`s -> return `3`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `vis[N][M] = false` and an empty BFS queue `q`.",
          "Scan all border cells (`r == 0`, `r == N - 1`, `c == 0`, `c == M - 1`); if `grid[r][c] == 1 && !vis[r][c]`, mark `vis[r][c] = true` and push `(r, c)` to `q`.",
          "Run BFS from `q` across 4 cardinal neighbors, marking and enqueuing any unvisited `'1'` cell.",
          "Count and return the number of cells with `grid[r][c] == 1 && !vis[r][c]`.",
        ],
        pseudocode: `function numberOfEnclaves(grid):
    N, M = dims(grid)
    vis = matrix(N, M, false); q = queue()
    for r, c on border where grid[r][c] == 1:
        if not vis[r][c]:
            vis[r][c] = true; q.push((r, c))
    while q not empty:
        (r, c) = q.pop()
        for (nr, nc) in 4-neighbors(r, c):
            if inBounds(nr, nc) and grid[nr][nc] == 1 and not vis[nr][nc]:
                vis[nr][nc] = true; q.push((nr, nc))
    return count(grid[r][c] == 1 and not vis[r][c])`,
      },
      code: {
        cpp: `#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    int numberOfEnclaves(vector<vector<int>>& grid) {
        int n = static_cast<int>(grid.size());
        int m = static_cast<int>(grid[0].size());
        vector<vector<bool>> vis(n, vector<bool>(m, false));
        queue<pair<int, int>> q;

        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < m; ++c) {
                if ((r == 0 || r == n - 1 || c == 0 || c == m - 1) && grid[r][c] == 1) {
                    vis[r][c] = true;
                    q.emplace(r, c);
                }
            }
        }

        const int dr[4] = {-1, 1, 0, 0};
        const int dc[4] = {0, 0, -1, 1};
        while (!q.empty()) {
            auto [r, c] = q.front();
            q.pop();
            for (int k = 0; k < 4; ++k) {
                int nr = r + dr[k], nc = c + dc[k];
                if (nr >= 0 && nr < n && nc >= 0 && nc < m &&
                    grid[nr][nc] == 1 && !vis[nr][nc]) {
                    vis[nr][nc] = true;
                    q.emplace(nr, nc);
                }
            }
        }

        int enclaves = 0;
        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < m; ++c) {
                if (grid[r][c] == 1 && !vis[r][c]) {
                    ++enclaves;
                }
            }
        }
        return enclaves;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int numberOfEnclaves(int[][] grid) {
        int n = grid.length, m = grid[0].length;
        boolean[][] vis = new boolean[n][m];
        Queue<int[]> q = new ArrayDeque<>();

        for (int r = 0; r < n; r++) {
            for (int c = 0; c < m; c++) {
                if ((r == 0 || r == n - 1 || c == 0 || c == m - 1) && grid[r][c] == 1) {
                    vis[r][c] = true;
                    q.offer(new int[] { r, c });
                }
            }
        }

        int[] dr = { -1, 1, 0, 0 };
        int[] dc = { 0, 0, -1, 1 };
        while (!q.isEmpty()) {
            int[] cur = q.poll();
            int r = cur[0], c = cur[1];
            for (int k = 0; k < 4; k++) {
                int nr = r + dr[k], nc = c + dc[k];
                if (nr >= 0 && nr < n && nc >= 0 && nc < m &&
                    grid[nr][nc] == 1 && !vis[nr][nc]) {
                    vis[nr][nc] = true;
                    q.offer(new int[] { nr, nc });
                }
            }
        }

        int enclaves = 0;
        for (int r = 0; r < n; r++) {
            for (int c = 0; c < m; c++) {
                if (grid[r][c] == 1 && !vis[r][c]) {
                    enclaves++;
                }
            }
        }
        return enclaves;
    }
}`,
        lineByLineNotes: [
          "Seeding all four borders in a single `(r, c)` loop avoids corner-cell duplication cleanly.",
          "Using an iterative BFS queue avoids stack overflow on `500 x 500 = 250,000` cell grids.",
        ],
        equivalenceNote:
          "Both implementations seed identical boundary land cells, run 4-directional BFS, and count unvisited interior `1`s.",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(N * M)",
        timeExplanation:
          "Each cell is visited at most once during boundary seeding, BFS expansion, and final counting.",
        spaceExplanation:
          "Stores `vis[N][M]` and the BFS queue of size at most `O(N * M)`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Per-Land-Cell BFS Boundary Escape Check",
          optimized: "Multi-Source Boundary BFS",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O((N * M)^2)",
          optimized: "O(N * M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N * M)",
          optimized: "O(N * M)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly encodes the forward reachability question.",
          optimized: "Single-pass `O(N * M)` runtime; scales smoothly up to `500 x 500`.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Times out on dense `500 x 500` grids.",
          optimized: "Allocates a visited matrix unless input `grid` is mutated in-place.",
        },
      ],
      preferableReason:
        "Reverse Multi-Source Boundary BFS solves the problem in one linear `O(N * M)` pass instead of repeating BFS from every land cell.",
      tradeoffNote:
        "This shares the exact same boundary-elimination pattern as Surrounded Regions (#349).",
    },
    takeaways: {
      keyConcept:
        "Reversing reachability—flooding inward from all border land cells—eliminates every non-enclave in `O(N * M)` time.",
      algorithmicPattern: "Reverse Multi-Source Grid BFS",
      commonMistakes: [
        "Using recursive DFS on `500 x 500` grids and hitting stack overflow on snake-shaped land paths.",
        "Forgetting to mark corner cells `(0,0)`, `(0,M-1)`, etc. once or checking `grid[r][c] == 1` inconsistently.",
      ],
      edgeCases: [
        "`1 x M` or `N x 1` grid: every cell lies on the boundary, so enclaves is always `0`.",
        "No land cells (`all 0s`): returns `0`.",
      ],
      interviewTips: [
        "Immediately connect this problem to Surrounded Regions (#349): both turn interior trapping into boundary flood fill.",
        "Note why BFS is safer than recursive DFS at `N, M = 500`.",
      ],
      relatedProblemIds: [
        "surrounded-regions",
        "number-of-islands",
        "flood-fill-algorithm",
      ],
    },
  },
  {
    id: "rotten-oranges",
    sequenceNumber: 347,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--traversal-problems",
    topicTitle: "Traversal Problems",
    title: "Rotten Oranges",
    difficulty: "Core",
    topicTags: ["Graphs", "Arrays"],
    patternTags: ["BFS / Level Order"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/rotten-oranges",
      leetcodeUrl: "https://leetcode.com/problems/rotting-oranges/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/rotting-oranges",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an `n x m` grid where `0` is an empty cell, `1` is a fresh orange, and `2` is a rotten orange, every minute any fresh orange 4-directionally adjacent to a rotten orange becomes rotten. Return the minimum number of minutes until no fresh oranges remain, or `-1` if impossible.",
      inputFormat:
        "An `n x m` integer matrix `grid` with values in `{0, 1, 2}`.",
      outputFormat:
        "Return an integer equal to the minimum elapsed minutes, or `-1` if any fresh orange can never rot.",
      constraints: [
        "1 <= n, m <= 500",
        "grid[i][j] is 0, 1, or 2",
      ],
      examples: [
        {
          input: "grid = [[2, 1, 1], [0, 1, 1], [1, 0, 1]]",
          output: "-1",
          explanation:
            "The fresh orange at bottom-left (2, 0) is surrounded by empty 0 cells and boundaries, so it never rots.",
        },
        {
          input: "grid = [[2, 1, 1], [1, 1, 0], [0, 1, 1]]",
          output: "4",
          explanation:
            "Rotting spreads 4-directionally from (0, 0), reaching (2, 2) at minute 4.",
        },
      ],
      starterSignatureNote:
        "C++: `int orangesRotting(vector<vector<int>>& grid)` | Java: `public int orangesRotting(int[][] grid)`.",
    },
    bruteForce: {
      label: "Minute-by-Minute Full-Grid Simulation",
      intuition: {
        thinking:
          "We can simulate the process literally one minute at a time: during minute `t`, scan the entire grid to find fresh oranges (`1`) touching any already-rotten orange (`2`), mark them to rot at the end of minute `t`, and stop as soon as a minute rots zero oranges.",
        coreIdea:
          "Copy `grid` to `cur`. Loop: create `next = cur`, scan every cell `(r, c)` where `cur[r][c] == 1`; if any 4-neighbor in `cur` equals `2`, set `next[r][c] = 2` and `rottedAny = true`. If `!rottedAny`, break; else `cur = next` and increment `minutes`. Finally return `-1` if any `1` remains, else `minutes`.",
        whyItWorks:
          "Separating `cur` and `next` ensures a newly rotten orange does not cascade twice inside the same minute, faithfully simulating synchronous wave spread.",
      },
      visual: {
        title: "Rotting Spread Graph on Example 1 [[2,1,1],[0,1,1],[1,0,1]]",
        caption: "Rotting reaches (2,2) in 4 waves, while isolated (2,0) stays fresh and forces -1.",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 340,
          viewBoxHeight: 200,
          nodes: [
            { id: "0_0", x: 65, y: 38, label: "0,0 (t=0)", highlight: "accent" },
            { id: "0_1", x: 165, y: 38, label: "0,1 (t=1)", highlight: "warn" },
            { id: "0_2", x: 265, y: 38, label: "0,2 (t=2)", highlight: "warn" },
            { id: "1_1", x: 165, y: 102, label: "1,1 (t=2)", highlight: "warn" },
            { id: "1_2", x: 265, y: 102, label: "1,2 (t=3)", highlight: "warn" },
            { id: "2_0", x: 65, y: 166, label: "2,0 (fresh!)", highlight: "success" },
            { id: "2_2", x: 265, y: 166, label: "2,2 (t=4)", highlight: "warn" },
          ],
          edges: [
            { from: "0_0", to: "0_1", highlight: true },
            { from: "0_1", to: "0_2", highlight: true },
            { from: "0_1", to: "1_1", highlight: true },
            { from: "0_2", to: "1_2" },
            { from: "1_1", to: "1_2" },
            { from: "1_2", to: "2_2" },
          ],
        },
        components: [
          {
            label: "Double-Buffered Grid",
            desc: "`cur` and `next` prevent same-minute chaining across newly infected cells.",
          },
          {
            label: "Isolated Fresh Check",
            desc: "After convergence, any remaining `1` (like `(2,0)`) forces return `-1`.",
          },
        ],
        walkthroughSteps: [
          "Minute 1: `(0,1)` rots; Minute 2: `(0,2)` and `(1,1)` rot.",
          "Minute 3: `(1,2)` rots; Minute 4: `(2,2)` rots.",
          "Minute 5: zero new oranges rot -> loop stops; `(2,0)` is still `1`, so return `-1`.",
        ],
      },
      algorithm: {
        steps: [
          "Clone `grid` into `cur` and initialize `minutes = 0`.",
          "Loop indefinitely: clone `cur` into `next`, set `rottedAny = false`.",
          "Scan all `(r, c)`: if `cur[r][c] == 1` and any 4-neighbor in `cur` equals `2`, set `next[r][c] = 2` and `rottedAny = true`.",
          "If `!rottedAny`, break; otherwise assign `cur = next` and increment `minutes`.",
          "Scan `cur` for any remaining `1`: if found return `-1`, else return `minutes`.",
        ],
        pseudocode: `function orangesRotting(grid):
    cur = copy(grid); minutes = 0
    while true:
        next = copy(cur); rottedAny = false
        for r, c where cur[r][c] == 1:
            if has4NeighborEqual2(cur, r, c):
                next[r][c] = 2; rottedAny = true
        if not rottedAny: break
        cur = next; minutes += 1
    return -1 if anyCellEquals1(cur) else minutes`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    int orangesRotting(vector<vector<int>>& grid) {
        int n = static_cast<int>(grid.size());
        int m = static_cast<int>(grid[0].size());
        vector<vector<int>> cur = grid;
        const int dr[4] = {-1, 1, 0, 0};
        const int dc[4] = {0, 0, -1, 1};

        int minutes = 0;
        while (true) {
            vector<vector<int>> next = cur;
            bool rottedAny = false;
            for (int r = 0; r < n; ++r) {
                for (int c = 0; c < m; ++c) {
                    if (cur[r][c] != 1) continue;
                    for (int k = 0; k < 4; ++k) {
                        int nr = r + dr[k], nc = c + dc[k];
                        if (nr >= 0 && nr < n && nc >= 0 && nc < m && cur[nr][nc] == 2) {
                            next[r][c] = 2;
                            rottedAny = true;
                            break;
                        }
                    }
                }
            }
            if (!rottedAny) break;
            cur.swap(next);
            ++minutes;
        }

        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < m; ++c) {
                if (cur[r][c] == 1) return -1;
            }
        }
        return minutes;
    }
};`,
        java: `class Solution {
    public int orangesRotting(int[][] grid) {
        int n = grid.length, m = grid[0].length;
        int[][] cur = new int[n][m];
        for (int i = 0; i < n; i++) {
            System.arraycopy(grid[i], 0, cur[i], 0, m);
        }

        int[] dr = { -1, 1, 0, 0 };
        int[] dc = { 0, 0, -1, 1 };
        int minutes = 0;

        while (true) {
            int[][] next = new int[n][m];
            for (int i = 0; i < n; i++) {
                System.arraycopy(cur[i], 0, next[i], 0, m);
            }
            boolean rottedAny = false;
            for (int r = 0; r < n; r++) {
                for (int c = 0; c < m; c++) {
                    if (cur[r][c] != 1) continue;
                    for (int k = 0; k < 4; k++) {
                        int nr = r + dr[k], nc = c + dc[k];
                        if (nr >= 0 && nr < n && nc >= 0 && nc < m && cur[nr][nc] == 2) {
                            next[r][c] = 2;
                            rottedAny = true;
                            break;
                        }
                    }
                }
            }
            if (!rottedAny) break;
            cur = next;
            minutes++;
        }

        for (int r = 0; r < n; r++) {
            for (int c = 0; c < m; c++) {
                if (cur[r][c] == 1) return -1;
            }
        }
        return minutes;
    }
}`,
        lineByLineNotes: [
          "Reading neighbors from `cur` and writing to `next` guarantees synchronous per-minute updates.",
          "Working on a copy leaves the caller's `grid` untouched.",
        ],
        equivalenceNote:
          "Both implementations run identical double-buffered minute-by-minute grid sweeps.",
      },
      complexity: {
        time: "O((N * M)^2)",
        space: "O(N * M)",
        timeExplanation:
          "If rotting travels across a snake path of `O(N * M)` cells, the simulation executes `O(N * M)` full-grid scans.",
        spaceExplanation:
          "Maintains `cur` and `next` `N x M` grids.",
      },
    },
    optimized: {
      label: "Multi-Source Level-Order BFS",
      intuition: {
        thinking:
          "Each minute corresponds to exactly one BFS wave expanding simultaneously from all currently rotten oranges. Using a queue seeded with all initial `2`s processes only the active frontier instead of re-scanning the entire grid.",
        coreIdea:
          "Count `fresh` oranges and push every cell with `grid[r][c] == 2` into a queue `q` on a cloned grid `state`. While `q` is non-empty and `fresh > 0`, process one BFS level (`sz = q.size()`), rotting 4-adjacent `1`s, decrementing `fresh`, and incrementing `minutes`.",
        whyItWorks:
          "Multi-source BFS visits every cell in non-decreasing shortest-distance order from the nearest rotten orange, so the last BFS level that rots a fresh orange equals the minimum minutes required.",
        bruteForceBottleneck:
          "Scanning all `N * M` cells every minute wastes time inspecting empty cells and already-rotten regions.",
        eliminatedWork:
          "Tracks only the active rotting frontier in a FIFO queue, touching each cell at most once.",
        techniqueUsed: "Multi-Source Level-Order BFS",
        comparisonWithBruteForce:
          "Drops runtime from `O((N * M)^2)` to optimal `O(N * M)`.",
      },
      visual: {
        title: "Multi-Source BFS Levels on Example 1",
        caption: "Queue processes exact minute waves; fresh count stops at 1 because (2,0) is unreachable.",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 340,
          viewBoxHeight: 200,
          nodes: [
            { id: "0_0", x: 65, y: 38, label: "0,0 (lvl 0)", highlight: "accent" },
            { id: "0_1", x: 165, y: 38, label: "0,1 (lvl 1)", highlight: "warn" },
            { id: "0_2", x: 265, y: 38, label: "0,2 (lvl 2)", highlight: "warn" },
            { id: "1_1", x: 165, y: 102, label: "1,1 (lvl 2)", highlight: "warn" },
            { id: "1_2", x: 265, y: 102, label: "1,2 (lvl 3)", highlight: "warn" },
            { id: "2_0", x: 65, y: 166, label: "2,0 (fresh=1)", highlight: "success" },
            { id: "2_2", x: 265, y: 166, label: "2,2 (lvl 4)", highlight: "warn" },
          ],
          edges: [
            { from: "0_0", to: "0_1", highlight: true },
            { from: "0_1", to: "0_2", highlight: true },
            { from: "0_1", to: "1_1", highlight: true },
            { from: "0_2", to: "1_2", highlight: true },
            { from: "1_1", to: "1_2" },
            { from: "1_2", to: "2_2", highlight: true },
          ],
        },
        components: [
          {
            label: "Multi-Source Seed Queue",
            desc: "Starts with all initial rotten oranges at `minute = 0`.",
          },
          {
            label: "Fresh Counter Guard",
            desc: "Loop condition `fresh > 0` prevents an off-by-one minute increment on the final leaf wave.",
          },
        ],
        walkthroughSteps: [
          "Count `fresh = 6`, push `(0,0)` into `q`.",
          "Process levels 1..4 rotting `(0,1), (0,2), (1,1), (1,2), (2,2)` (`fresh` drops from `6` to `1`).",
          "Queue empties with `fresh == 1 > 0`, so return `-1`.",
        ],
      },
      algorithm: {
        steps: [
          "Clone `grid` into `state` (or mark visited), count `fresh` (`1`s), and enqueue all initial `2`s.",
          "If `fresh == 0`, return `0` immediately.",
          "Initialize `minutes = 0`. While `!q.empty() && fresh > 0`: increment `minutes` and iterate over the current level's `sz = q.size()` cells.",
          "For each popped cell, check 4 neighbors: if `state[nr][nc] == 1`, set `state[nr][nc] = 2`, decrement `fresh`, and push `(nr, nc)`.",
          "Return `fresh == 0 ? minutes : -1`.",
        ],
        pseudocode: `function orangesRotting(grid):
    state = copy(grid); q = queue(); fresh = 0
    for r, c:
        if state[r][c] == 2: q.push((r, c))
        else if state[r][c] == 1: fresh += 1
    minutes = 0
    while q not empty and fresh > 0:
        minutes += 1
        for i from 1 to size(q):
            (r, c) = q.pop()
            for (nr, nc) in 4-neighbors(r, c):
                if inBounds(nr, nc) and state[nr][nc] == 1:
                    state[nr][nc] = 2; fresh -= 1; q.push((nr, nc))
    return minutes if fresh == 0 else -1`,
      },
      code: {
        cpp: `#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    int orangesRotting(vector<vector<int>>& grid) {
        int n = static_cast<int>(grid.size());
        int m = static_cast<int>(grid[0].size());
        vector<vector<int>> state = grid;
        queue<pair<int, int>> q;
        int fresh = 0;

        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < m; ++c) {
                if (state[r][c] == 2) {
                    q.emplace(r, c);
                } else if (state[r][c] == 1) {
                    ++fresh;
                }
            }
        }

        if (fresh == 0) return 0;

        const int dr[4] = {-1, 1, 0, 0};
        const int dc[4] = {0, 0, -1, 1};
        int minutes = 0;

        while (!q.empty() && fresh > 0) {
            int sz = static_cast<int>(q.size());
            ++minutes;
            for (int i = 0; i < sz; ++i) {
                auto [r, c] = q.front();
                q.pop();
                for (int k = 0; k < 4; ++k) {
                    int nr = r + dr[k], nc = c + dc[k];
                    if (nr >= 0 && nr < n && nc >= 0 && nc < m && state[nr][nc] == 1) {
                        state[nr][nc] = 2;
                        --fresh;
                        q.emplace(nr, nc);
                    }
                }
            }
        }
        return (fresh == 0) ? minutes : -1;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int orangesRotting(int[][] grid) {
        int n = grid.length, m = grid[0].length;
        int[][] state = new int[n][m];
        Queue<int[]> q = new ArrayDeque<>();
        int fresh = 0;

        for (int r = 0; r < n; r++) {
            for (int c = 0; c < m; c++) {
                state[r][c] = grid[r][c];
                if (state[r][c] == 2) {
                    q.offer(new int[] { r, c });
                } else if (state[r][c] == 1) {
                    fresh++;
                }
            }
        }

        if (fresh == 0) return 0;

        int[] dr = { -1, 1, 0, 0 };
        int[] dc = { 0, 0, -1, 1 };
        int minutes = 0;

        while (!q.isEmpty() && fresh > 0) {
            int sz = q.size();
            minutes++;
            for (int i = 0; i < sz; i++) {
                int[] cur = q.poll();
                int r = cur[0], c = cur[1];
                for (int k = 0; k < 4; k++) {
                    int nr = r + dr[k], nc = c + dc[k];
                    if (nr >= 0 && nr < n && nc >= 0 && nc < m && state[nr][nc] == 1) {
                        state[nr][nc] = 2;
                        fresh--;
                        q.offer(new int[] { nr, nc });
                    }
                }
            }
        }
        return (fresh == 0) ? minutes : -1;
    }
}`,
        lineByLineNotes: [
          "Looping while `!q.empty() && fresh > 0` prevents incrementing `minutes` on the final frontier wave after the last fresh orange has already rotted.",
          "Returning `0` immediately when `fresh == 0` handles all-empty or all-rotten grids cleanly.",
        ],
        equivalenceNote:
          "Both implementations run identical multi-source level-order BFS on a local copy of `grid`.",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(N * M)",
        timeExplanation:
          "Every cell enters the queue at most once and checks 4 constant-time neighbors.",
        spaceExplanation:
          "The cloned `state` grid and BFS queue each use at most `O(N * M)` space.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Minute-by-Minute Double-Buffered Grid Simulation",
          optimized: "Multi-Source Level-Order BFS",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O((N * M)^2)",
          optimized: "O(N * M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N * M)",
          optimized: "O(N * M)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Needs no queue structure.",
          optimized: "Optimal `O(N * M)` runtime; essential for `500 x 500` grids.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Re-scans the whole grid every minute.",
          optimized: "Requires a FIFO queue for active frontier cells.",
        },
      ],
      preferableReason:
        "Multi-Source BFS propagates all rotting waves simultaneously in linear `O(N * M)` time.",
      tradeoffNote:
        "DFS cannot be used directly without tracking minimum timestamps per cell and relaxing repeatedly (`O((N*M)^2)`), making BFS uniquely natural here.",
    },
    takeaways: {
      keyConcept:
        "Simultaneous minimum-time grid spread from multiple starting cells is a textbook Multi-Source Level-Order BFS.",
      algorithmicPattern: "Multi-Source BFS (Shortest Unweighted Wave)",
      commonMistakes: [
        "Running separate BFS from each `2` instead of seeding all `2`s into the queue at minute `0`.",
        "Incrementing `minutes` after popping the last wave when no fresh oranges rotted, yielding `ans + 1` (off-by-one).",
      ],
      edgeCases: [
        "No fresh oranges initially (`[[0, 2]]` or `[[0]]`): must return `0`, not `-1`.",
        "Fresh oranges exist with zero rotten oranges (`[[1]]`): `q` is empty, `fresh > 0`, returns `-1`.",
      ],
      interviewTips: [
        "Show how `while (!q.empty() && fresh > 0)` cleanly eliminates the classic off-by-one minute error.",
        "Explain why DFS fails to give minimum time in one pass because a longer path could reach a fresh orange before a shorter path from another rotten orange.",
      ],
      relatedProblemIds: [
        "distance-of-nearest-cell-having-one",
        "number-of-enclaves",
        "surrounded-regions",
      ],
    },
  },
  {
    id: "distance-of-nearest-cell-having-one",
    sequenceNumber: 348,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--traversal-problems",
    topicTitle: "Traversal Problems",
    title: "Distance of nearest cell having one",
    difficulty: "Core",
    topicTags: ["Graphs"],
    patternTags: ["BFS / Level Order"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/distance-of-nearest-cell-having-one",
      leetcodeUrl: "https://leetcode.com/problems/01-matrix/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/distance-of-the-nearest-cell-having-1-in-a-binary-matrix",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an `N x M` binary grid containing at least one `1`, compute for every cell `(i, j)` the minimum Manhattan distance `|i - r| + |j - c|` to any cell `(r, c)` containing `1`.",
      inputFormat:
        "An `N x M` binary matrix `grid` containing `0`s and `1`s with at least one `1`.",
      outputFormat:
        "Return an `N x M` integer matrix `dist` where `dist[i][j]` is the distance to the nearest `1` (`0` if `grid[i][j] == 1`).",
      constraints: [
        "1 <= N, M <= 500",
        "grid[i][j] is 0 or 1",
        "At least one 1 exists in the grid",
      ],
      examples: [
        {
          input: "grid = [[0, 1, 1, 0], [1, 1, 0, 0], [0, 0, 1, 1]]",
          output: "[[1, 0, 0, 1], [0, 0, 1, 1], [1, 1, 0, 0]]",
          explanation:
            "Every `1` has distance 0, and every `0` in this grid is 4-adjacent to at least one `1`, so all `0`s have distance 1.",
        },
        {
          input: "grid = [[1, 0, 1], [1, 1, 0], [1, 0, 0]]",
          output: "[[0, 1, 0], [0, 0, 1], [0, 1, 2]]",
          explanation:
            "Cell (2, 2) is two steps away from the nearest 1s at (1, 1) and (2, 0).",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<int>> nearest(vector<vector<int>> grid)` | Java: `public int[][] nearest(int[][] grid)`.",
    },
    bruteForce: {
      label: "Per-Cell Manhattan Scan Across All Ones",
      intuition: {
        thinking:
          "If a cell `(i, j)` holds `1`, its distance is `0`. If it holds `0`, we can directly apply the definition `min(|i - r| + |j - c|)` by comparing `(i, j)` against every `1` cell in the matrix.",
        coreIdea:
          "Collect the coordinates of all `1` cells into a list `ones`. For each cell `(i, j)`: if `grid[i][j] == 1`, set `dist[i][j] = 0`; otherwise loop over all `(r, c)` in `ones` and take `min(|i - r| + |j - c|)`.",
        whyItWorks:
          "Checking every `1` cell guarantees finding the exact global minimum Manhattan distance for every `0` cell.",
      },
      visual: {
        title: "Nearest-1 Distance Graph on Example 1",
        caption: "All 1s sit at distance 0; every 0 in Example 1 has a direct edge to a 1 at distance 1.",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 380,
          viewBoxHeight: 200,
          nodes: [
            { id: "0_1", x: 140, y: 40, label: "0,1 (d=0)", highlight: "accent" },
            { id: "0_2", x: 240, y: 40, label: "0,2 (d=0)", highlight: "accent" },
            { id: "1_0", x: 50, y: 100, label: "1,0 (d=0)", highlight: "accent" },
            { id: "2_2", x: 240, y: 162, label: "2,2 (d=0)", highlight: "accent" },
            { id: "0_0", x: 50, y: 40, label: "0,0 (d=1)", highlight: "success" },
            { id: "0_3", x: 330, y: 40, label: "0,3 (d=1)", highlight: "success" },
            { id: "1_2", x: 240, y: 100, label: "1,2 (d=1)", highlight: "success" },
            { id: "1_3", x: 330, y: 100, label: "1,3 (d=1)", highlight: "success" },
          ],
          edges: [
            { from: "0_1", to: "0_0", highlight: true },
            { from: "0_2", to: "0_3", highlight: true },
            { from: "0_2", to: "1_2", highlight: true },
            { from: "2_2", to: "1_2", dashed: true },
            { from: "1_2", to: "1_3", dashed: true },
          ],
        },
        components: [
          {
            label: "Ones Coordinate List",
            desc: "Stores every `(r, c)` with `grid[r][c] == 1`.",
          },
          {
            label: "Exhaustive Distance Min",
            desc: "Computes `|i - r| + |j - c|` against every `1` for each `0` cell.",
          },
        ],
        walkthroughSteps: [
          "Collect all `1` coordinates: `(0,1), (0,2), (1,0), (1,1), (2,2), (2,3)`.",
          "For `(0,0)`, minimize Manhattan distance across all 6 ones -> `|0-0| + |0-1| = 1`.",
          "Repeat for every remaining `0` cell to populate the `dist` matrix.",
        ],
      },
      algorithm: {
        steps: [
          "Gather all coordinates `(r, c)` where `grid[r][c] == 1` into `ones`.",
          "Allocate `dist[N][M]` initialized to `0`.",
          "For each `(i, j)` where `grid[i][j] == 0`, set `best = INF`, iterate over `(r, c)` in `ones` updating `best = min(best, abs(i - r) + abs(j - c))`, and store `dist[i][j] = best`.",
          "Return `dist`.",
        ],
        pseudocode: `function nearest(grid):
    N, M = dims(grid)
    ones = [(r, c) where grid[r][c] == 1]
    dist = matrix(N, M, 0)
    for i from 0 to N - 1:
        for j from 0 to M - 1:
            if grid[i][j] == 0:
                best = INF
                for (r, c) in ones:
                    best = min(best, abs(i - r) + abs(j - c))
                dist[i][j] = best
    return dist`,
      },
      code: {
        cpp: `#include <algorithm>
#include <climits>
#include <cstdlib>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> nearest(vector<vector<int>> grid) {
        int n = static_cast<int>(grid.size());
        int m = static_cast<int>(grid[0].size());
        vector<pair<int, int>> ones;
        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < m; ++c) {
                if (grid[r][c] == 1) {
                    ones.emplace_back(r, c);
                }
            }
        }

        vector<vector<int>> dist(n, vector<int>(m, 0));
        for (int i = 0; i < n; ++i) {
            for (int j = 0; j < m; ++j) {
                if (grid[i][j] == 0) {
                    int best = INT_MAX;
                    for (const auto& p : ones) {
                        best = min(best, abs(i - p.first) + abs(j - p.second));
                    }
                    dist[i][j] = best;
                }
            }
        }
        return dist;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[][] nearest(int[][] grid) {
        int n = grid.length, m = grid[0].length;
        List<int[]> ones = new ArrayList<>();
        for (int r = 0; r < n; r++) {
            for (int c = 0; c < m; c++) {
                if (grid[r][c] == 1) {
                    ones.add(new int[] { r, c });
                }
            }
        }

        int[][] dist = new int[n][m];
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < m; j++) {
                if (grid[i][j] == 0) {
                    int best = Integer.MAX_VALUE;
                    for (int[] p : ones) {
                        best = Math.min(best, Math.abs(i - p[0]) + Math.abs(j - p[1]));
                    }
                    dist[i][j] = best;
                }
            }
        }
        return dist;
    }
}`,
        lineByLineNotes: [
          "Computing Manhattan distance directly avoids BFS setup on tiny matrices, though it degrades quadratically on `500 x 500` grids.",
          "Since constraints guarantee at least one `1`, `best` is always overwritten by a valid finite distance.",
        ],
        equivalenceNote:
          "Both implementations collect all `1` coordinates and compute the exact minimum Manhattan distance per `0` cell.",
      },
      complexity: {
        time: "O((N * M)^2)",
        space: "O(N * M)",
        timeExplanation:
          "When half the cells are `0` and half are `1`, each of `O(N * M)` zeros scans `O(N * M)` ones.",
        spaceExplanation:
          "Stores the `ones` list and the `N x M` result matrix.",
      },
    },
    optimized: {
      label: "Multi-Source BFS from All Ones",
      intuition: {
        thinking:
          "Manhattan distance between two grid cells equals the shortest unweighted 4-directional path length. By launching a single BFS simultaneously from ALL `1` cells at distance `0`, every `0` cell is reached for the very first time at its exact minimum distance.",
        coreIdea:
          "Initialize `dist[N][M] = -1`. Push every cell with `grid[r][c] == 1` into a queue `q` with `dist[r][c] = 0`. Pop `(r, c)` from `q` and for each 4-neighbor `(nr, nc)` still equal to `-1`, set `dist[nr][nc] = dist[r][c] + 1` and push `(nr, nc)`.",
        whyItWorks:
          "Because the BFS queue processes cells in strictly non-decreasing order of distance `0, 1, 2, ...`, the first time any cell is reached determines its exact shortest distance to the closest `1`.",
        bruteForceBottleneck:
          "Comparing every `0` cell against every `1` cell scales as `O((N * M)^2)` (`~6 * 10^{10}` ops on `500 x 500`).",
        eliminatedWork:
          "Replaces global pairwise distance checks with local 4-neighbor expansion where each cell is finalized once.",
        techniqueUsed: "Multi-Source Shortest-Path BFS",
        comparisonWithBruteForce:
          "Reduces runtime from `O((N * M)^2)` to optimal `O(N * M)`.",
      },
      visual: {
        title: "Multi-Source BFS Distance Wave on Example 1",
        caption: "Distance-0 sources expand synchronously to fill all distance-1 neighbors in one wave.",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 380,
          viewBoxHeight: 200,
          nodes: [
            { id: "0_1", x: 140, y: 40, label: "0,1 (0)", highlight: "accent" },
            { id: "0_2", x: 240, y: 40, label: "0,2 (0)", highlight: "accent" },
            { id: "1_0", x: 50, y: 100, label: "1,0 (0)", highlight: "accent" },
            { id: "2_2", x: 240, y: 162, label: "2,2 (0)", highlight: "accent" },
            { id: "0_0", x: 50, y: 40, label: "0,0 (1)", highlight: "success" },
            { id: "0_3", x: 330, y: 40, label: "0,3 (1)", highlight: "success" },
            { id: "1_2", x: 240, y: 100, label: "1,2 (1)", highlight: "success" },
            { id: "1_3", x: 330, y: 100, label: "1,3 (1)", highlight: "success" },
          ],
          edges: [
            { from: "0_1", to: "0_0", highlight: true },
            { from: "0_2", to: "0_3", highlight: true },
            { from: "0_2", to: "1_2", highlight: true },
            { from: "2_2", to: "1_2" },
            { from: "1_0", to: "0_0" },
          ],
        },
        components: [
          {
            label: "Distance Matrix (-1 Sentinel)",
            desc: "`dist[r][c] == -1` doubles as unvisited flag, eliminating a separate `vis` array.",
          },
          {
            label: "Multi-Source Queue",
            desc: "Starts with all `1` cells at `dist = 0` and expands outward by `+1` per hop.",
          },
        ],
        walkthroughSteps: [
          "Enqueue all six `1` cells with `dist = 0`; all `0` cells start at `-1`.",
          "Pop distance-0 cells and relax unvisited `(-1)` neighbors `(0,0), (0,3), (1,2), (1,3), (2,0), (2,1)` to `dist = 1`.",
          "All cells are now finalized (`dist != -1`); queue drains and returns `dist`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `dist[N][M]` to `-1` and create an empty BFS queue `q`.",
          "For every `(r, c)` with `grid[r][c] == 1`, set `dist[r][c] = 0` and push `(r, c)` to `q`.",
          "While `q` is non-empty, pop `(r, c)` and check its 4 neighbors `(nr, nc)`: if in bounds and `dist[nr][nc] == -1`, set `dist[nr][nc] = dist[r][c] + 1` and push `(nr, nc)`.",
          "Return `dist`.",
        ],
        pseudocode: `function nearest(grid):
    N, M = dims(grid)
    dist = matrix(N, M, -1); q = queue()
    for r, c where grid[r][c] == 1:
        dist[r][c] = 0; q.push((r, c))
    while q not empty:
        (r, c) = q.pop()
        for (nr, nc) in 4-neighbors(r, c):
            if inBounds(nr, nc) and dist[nr][nc] == -1:
                dist[nr][nc] = dist[r][c] + 1
                q.push((nr, nc))
    return dist`,
      },
      code: {
        cpp: `#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<int>> nearest(vector<vector<int>> grid) {
        int n = static_cast<int>(grid.size());
        int m = static_cast<int>(grid[0].size());
        vector<vector<int>> dist(n, vector<int>(m, -1));
        queue<pair<int, int>> q;

        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < m; ++c) {
                if (grid[r][c] == 1) {
                    dist[r][c] = 0;
                    q.emplace(r, c);
                }
            }
        }

        const int dr[4] = {-1, 1, 0, 0};
        const int dc[4] = {0, 0, -1, 1};

        while (!q.empty()) {
            auto [r, c] = q.front();
            q.pop();
            for (int k = 0; k < 4; ++k) {
                int nr = r + dr[k], nc = c + dc[k];
                if (nr >= 0 && nr < n && nc >= 0 && nc < m && dist[nr][nc] == -1) {
                    dist[nr][nc] = dist[r][c] + 1;
                    q.emplace(nr, nc);
                }
            }
        }
        return dist;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[][] nearest(int[][] grid) {
        int n = grid.length, m = grid[0].length;
        int[][] dist = new int[n][m];
        Queue<int[]> q = new ArrayDeque<>();

        for (int r = 0; r < n; r++) {
            for (int c = 0; c < m; c++) {
                if (grid[r][c] == 1) {
                    dist[r][c] = 0;
                    q.offer(new int[] { r, c });
                } else {
                    dist[r][c] = -1;
                }
            }
        }

        int[] dr = { -1, 1, 0, 0 };
        int[] dc = { 0, 0, -1, 1 };

        while (!q.isEmpty()) {
            int[] cur = q.poll();
            int r = cur[0], c = cur[1];
            for (int k = 0; k < 4; k++) {
                int nr = r + dr[k], nc = c + dc[k];
                if (nr >= 0 && nr < n && nc >= 0 && nc < m && dist[nr][nc] == -1) {
                    dist[nr][nc] = dist[r][c] + 1;
                    q.offer(new int[] { nr, nc });
                }
            }
        }
        return dist;
    }
}`,
        lineByLineNotes: [
          "Using `-1` in `dist` eliminates a separate `vis` grid while ensuring each `0` cell is assigned once on its first BFS visit.",
          "Notice that in LeetCode 542 ('01 Matrix'), the target cell is `0` instead of `1`, whereas here the target cell is `1`—only the seed condition flips.",
        ],
        equivalenceNote:
          "Both implementations initialize `dist` with `0` for `1`s and `-1` for `0`s, then run identical multi-source BFS.",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(N * M)",
        timeExplanation:
          "Every grid cell is pushed and popped once in `O(1)` time per neighbor check.",
        spaceExplanation:
          "Stores the `N x M` output `dist` matrix and a queue holding up to `O(N * M)` cells.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Per-Cell Manhattan Scan Over All Ones",
          optimized: "Multi-Source BFS from All Ones",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O((N * M)^2)",
          optimized: "O(N * M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N * M)",
          optimized: "O(N * M)",
        },
        {
          parameter: "Advantages",
          bruteForce: "No queue required.",
          optimized: "Linear `O(N * M)` worst-case time across all densities of `0`s and `1`s.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Severely exceeds time limits on `500 x 500` grids.",
          optimized: "Uses `O(N * M)` queue space in worst-case checkerboard layouts.",
        },
      ],
      preferableReason:
        "Multi-Source BFS computes all `N * M` nearest distances simultaneously in `O(N * M)` time.",
      tradeoffNote:
        "A two-pass 2D DP (top-left to bottom-right, then bottom-right to top-left) also runs in `O(N * M)` time using `O(1)` extra space beyond the output matrix.",
    },
    takeaways: {
      keyConcept:
        "Start BFS from ALL target `1`s simultaneously at distance `0` rather than running separate searches from every `0`.",
      algorithmicPattern: "Multi-Source BFS / Distance Field",
      commonMistakes: [
        "Confusing this problem (`nearest 1`) with LeetCode 542 (`nearest 0`) and seeding the wrong binary value.",
        "Running BFS from every `0` independently, causing `O((N * M)^2)` TLE.",
      ],
      edgeCases: [
        "All cells are `1`: every cell has distance `0`.",
        "Single `1` in one corner of a `500 x 500` grid: distances smoothly increase up to `(N - 1) + (M - 1)`.",
      ],
      interviewTips: [
        "Mention the 2-pass DP alternative (`min(top, left) + 1`, then `min(bottom, right) + 1`) if asked to eliminate queue space.",
        "Clarify that 4-directional grid steps match `|i1 - i2| + |j1 - j2|` Manhattan distance.",
      ],
      relatedProblemIds: [
        "rotten-oranges",
        "number-of-enclaves",
        "surrounded-regions",
      ],
    },
  },
  {
    id: "surrounded-regions",
    sequenceNumber: 349,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--traversal-problems",
    topicTitle: "Traversal Problems",
    title: "Surrounded Regions",
    difficulty: "Core",
    topicTags: ["Graphs", "Arrays"],
    patternTags: ["Graph DFS / Connected Components"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/surrounded-regions",
      leetcodeUrl: "https://leetcode.com/problems/surrounded-regions/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/surrounded-regions",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an `N x M` matrix `mat` containing `'X'` and `'O'`, replace every `'O'` cell that is completely surrounded by `'X'` with `'X'`. Any `'O'` connected 4-directionally to a border cell of `mat` is not surrounded and must remain `'O'`.",
      inputFormat:
        "An `N x M` character matrix `mat` consisting of `'X'` and `'O'`.",
      outputFormat:
        "Return the updated `N x M` character matrix with all non-border-connected `'O'` regions flipped to `'X'`.",
      constraints: [
        "1 <= N, M <= 300",
        "mat[i][j] is 'X' or 'O'",
      ],
      examples: [
        {
          input:
            "mat = [['X','X','X','X'], ['X','O','O','X'], ['X','X','O','X'], ['X','O','X','X']]",
          output:
            "[['X','X','X','X'], ['X','X','X','X'], ['X','X','X','X'], ['X','O','X','X']]",
          explanation:
            "The connected region {(1,1),(1,2),(2,2)} does not touch any border and flips to 'X', while (3,1) is on the bottom row and stays 'O'.",
        },
        {
          input: "mat = [['X','X','X'], ['X','O','X'], ['X','X','X']]",
          output: "[['X','X','X'], ['X','X','X'], ['X','X','X']]",
          explanation:
            "The single interior 'O' at (1, 1) is surrounded on all four sides and flips to 'X'.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<vector<char>> fill(vector<vector<char>> mat)` | Java: `public char[][] fill(char[][] mat)`.",
    },
    bruteForce: {
      label: "Per-Cell Border-Reachability BFS Check",
      intuition: {
        thinking:
          "Each `'O'` should be flipped to `'X'` if and only if its connected component of `'O'`s has no path to the matrix border. Testing each `'O'` cell individually with a BFS directly checks whether it can reach the border.",
        coreIdea:
          "Create `ans` as a copy of `mat`. For every `(r, c)` where `mat[r][c] == 'O'`, launch a fresh BFS from `(r, c)` across `'O'` cells: if the BFS never touches row `0`, row `N - 1`, col `0`, or col `M - 1`, set `ans[r][c] = 'X'`.",
        whyItWorks:
          "Checking border reachability individually on `mat` preserves original `'O'` paths while accurately classifying every `'O'` cell.",
      },
      visual: {
        title: "Surrounded vs Border-Connected 'O' Graph on Example 1",
        caption: "Region {(1,1),(1,2),(2,2)} cannot reach the border (-> 'X'); border cell (3,1) stays 'O'.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 320,
          viewBoxHeight: 190,
          nodes: [
            { id: "1_1", x: 100, y: 50, label: "1,1 (O->X)", highlight: "success" },
            { id: "1_2", x: 200, y: 50, label: "1,2 (O->X)", highlight: "success" },
            { id: "2_2", x: 200, y: 120, label: "2,2 (O->X)", highlight: "success" },
            { id: "3_1", x: 100, y: 160, label: "3,1 (O stays)", sub: "border!", highlight: "warn" },
          ],
          edges: [
            { from: "1_1", to: "1_2", highlight: true },
            { from: "1_2", to: "2_2", highlight: true },
          ],
        },
        components: [
          {
            label: "Isolated Escape Test",
            desc: "Runs BFS from each `'O'` separately to check whether a border coordinate is reachable.",
          },
          {
            label: "Output Copy",
            desc: "Flips `ans[r][c]` to `'X'` without corrupting `mat` for subsequent checks.",
          },
        ],
        walkthroughSteps: [
          "Test `(1,1)`, `(1,2)`, `(2,2)`: none reaches any border -> all three become `'X'` in `ans`.",
          "Test `(3,1)`: sits on `row == 3` (`N - 1`), so BFS returns `true` and `(3,1)` remains `'O'`.",
        ],
      },
      algorithm: {
        steps: [
          "Clone `mat` into `ans`.",
          "For every `(r, c)` where `mat[r][c] == 'O'`, run a BFS over `'O'` cells in `mat` starting at `(r, c)`.",
          "If the BFS reaches any border cell (`r == 0 || r == N - 1 || c == 0 || c == M - 1`), keep `ans[r][c] = 'O'`; otherwise set `ans[r][c] = 'X'`.",
          "Return `ans`.",
        ],
        pseudocode: `function fill(mat):
    ans = copy(mat)
    for r, c where mat[r][c] == 'O':
        if not reachesBorderBFS(r, c, mat):
            ans[r][c] = 'X'
    return ans`,
      },
      code: {
        cpp: `#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    bool reachesBorder(int sr, int sc, const vector<vector<char>>& mat) {
        int n = static_cast<int>(mat.size());
        int m = static_cast<int>(mat[0].size());
        vector<vector<bool>> vis(n, vector<bool>(m, false));
        queue<pair<int, int>> q;
        vis[sr][sc] = true;
        q.emplace(sr, sc);

        const int dr[4] = {-1, 1, 0, 0};
        const int dc[4] = {0, 0, -1, 1};
        while (!q.empty()) {
            auto [r, c] = q.front();
            q.pop();
            if (r == 0 || r == n - 1 || c == 0 || c == m - 1) return true;
            for (int k = 0; k < 4; ++k) {
                int nr = r + dr[k], nc = c + dc[k];
                if (nr >= 0 && nr < n && nc >= 0 && nc < m &&
                    mat[nr][nc] == 'O' && !vis[nr][nc]) {
                    vis[nr][nc] = true;
                    q.emplace(nr, nc);
                }
            }
        }
        return false;
    }

public:
    vector<vector<char>> fill(vector<vector<char>> mat) {
        int n = static_cast<int>(mat.size());
        int m = static_cast<int>(mat[0].size());
        vector<vector<char>> ans = mat;
        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < m; ++c) {
                if (mat[r][c] == 'O' && !reachesBorder(r, c, mat)) {
                    ans[r][c] = 'X';
                }
            }
        }
        return ans;
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean reachesBorder(int sr, int sc, char[][] mat) {
        int n = mat.length, m = mat[0].length;
        boolean[][] vis = new boolean[n][m];
        Queue<int[]> q = new ArrayDeque<>();
        vis[sr][sc] = true;
        q.offer(new int[] { sr, sc });

        int[] dr = { -1, 1, 0, 0 };
        int[] dc = { 0, 0, -1, 1 };
        while (!q.isEmpty()) {
            int[] cur = q.poll();
            int r = cur[0], c = cur[1];
            if (r == 0 || r == n - 1 || c == 0 || c == m - 1) return true;
            for (int k = 0; k < 4; k++) {
                int nr = r + dr[k], nc = c + dc[k];
                if (nr >= 0 && nr < n && nc >= 0 && nc < m &&
                    mat[nr][nc] == 'O' && !vis[nr][nc]) {
                    vis[nr][nc] = true;
                    q.offer(new int[] { nr, nc });
                }
            }
        }
        return false;
    }

    public char[][] fill(char[][] mat) {
        int n = mat.length, m = mat[0].length;
        char[][] ans = new char[n][m];
        for (int i = 0; i < n; i++) {
            System.arraycopy(mat[i], 0, ans[i], 0, m);
        }
        for (int r = 0; r < n; r++) {
            for (int c = 0; c < m; c++) {
                if (mat[r][c] == 'O' && !reachesBorder(r, c, mat)) {
                    ans[r][c] = 'X';
                }
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "Reading from unmodified `mat` while mutating `ans` prevents early flips from breaking neighbor reachability.",
          "Repeats BFS work across every cell of a large interior `'O'` region.",
        ],
        equivalenceNote:
          "Both implementations test every `'O'` cell via isolated BFS and flip unreachable cells in a cloned matrix.",
      },
      complexity: {
        time: "O((N * M)^2)",
        space: "O(N * M)",
        timeExplanation:
          "Up to `O(N * M)` interior `'O'` cells each trigger a BFS spanning up to `O(N * M)` cells.",
        spaceExplanation:
          "Stores `ans` and per-call `vis` matrix of size `N x M`.",
      },
    },
    optimized: {
      label: "Boundary Multi-Source BFS Preservation",
      intuition: {
        thinking:
          "Every `'O'` that survives must connect to at least one `'O'` on the perimeter. Starting a single traversal from all perimeter `'O'` cells marks every safe `'O'`, allowing every unvisited `'O'` to be flipped to `'X'` in one pass.",
        coreIdea:
          "Seed a BFS queue with all `'O'` cells on the 4 borders and mark them `safe[r][c] = true`. Expand 4-directionally to mark all reachable `'O'`s as safe. Finally build/update the result so any `'O'` with `!safe[r][c]` becomes `'X'`.",
        whyItWorks:
          "Connectedness in an undirected grid is symmetric: an `'O'` can escape to the border if and only if a border `'O'` can reach it.",
        bruteForceBottleneck:
          "Launching a fresh BFS from every interior `'O'` re-traverses the same components repeatedly.",
        eliminatedWork:
          "Traverses each border-connected `'O'` cell once and skips interior `'O'` components entirely during graph search.",
        techniqueUsed: "Boundary Multi-Source Grid BFS",
        comparisonWithBruteForce:
          "Cuts time complexity from `O((N * M)^2)` to strict linear `O(N * M)`.",
      },
      visual: {
        title: "Boundary BFS Preservation on Example 1",
        caption: "Seed BFS at border (3,1) to mark it safe; unvisited {(1,1),(1,2),(2,2)} flip to 'X'.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 320,
          viewBoxHeight: 190,
          nodes: [
            { id: "1_1", x: 100, y: 50, label: "1,1 (flip X)", highlight: "success" },
            { id: "1_2", x: 200, y: 50, label: "1,2 (flip X)", highlight: "success" },
            { id: "2_2", x: 200, y: 120, label: "2,2 (flip X)", highlight: "success" },
            { id: "3_1", x: 100, y: 160, label: "3,1 (safe!)", sub: "border seed", highlight: "accent" },
          ],
          edges: [
            { from: "1_1", to: "1_2", highlight: true },
            { from: "1_2", to: "2_2", highlight: true },
          ],
        },
        components: [
          {
            label: "Safe Boolean Mask",
            desc: "Records all `'O'` cells reachable from any border cell without altering `'O'`/`'X'` tokens prematurely.",
          },
          {
            label: "Perimeter Seed Loop",
            desc: "Enqueues border `'O'`s along top/bottom rows and left/right columns.",
          },
        ],
        walkthroughSteps: [
          "Border scan finds `(3,1) == 'O'`, marks `safe[3][1] = true`, and pushes `(3,1)`.",
          "BFS checks 4 neighbors of `(3,1)`—none are `'O'`, so queue ends.",
          "Sweep grid: flip unvisited `'O'`s `(1,1), (1,2), (2,2)` to `'X'` and keep `(3,1)` as `'O'`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `safe[N][M] = false` and an empty BFS queue `q`.",
          "Push all border `'O'` cells (`r == 0`, `r == N - 1`, `c == 0`, `c == M - 1`) into `q` with `safe[r][c] = true`.",
          "Run 4-directional BFS from `q`, marking every reachable `'O'` as `safe[nr][nc] = true`.",
          "Create `ans` from `mat`: for every `(r, c)` where `ans[r][c] == 'O' && !safe[r][c]`, set `ans[r][c] = 'X'`; return `ans`.",
        ],
        pseudocode: `function fill(mat):
    N, M = dims(mat)
    safe = matrix(N, M, false); q = queue()
    for r, c on border where mat[r][c] == 'O':
        safe[r][c] = true; q.push((r, c))
    while q not empty:
        (r, c) = q.pop()
        for (nr, nc) in 4-neighbors(r, c):
            if inBounds(nr, nc) and mat[nr][nc] == 'O' and not safe[nr][nc]:
                safe[nr][nc] = true; q.push((nr, nc))
    ans = copy(mat)
    for r, c where ans[r][c] == 'O' and not safe[r][c]:
        ans[r][c] = 'X'
    return ans`,
      },
      code: {
        cpp: `#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    vector<vector<char>> fill(vector<vector<char>> mat) {
        int n = static_cast<int>(mat.size());
        int m = static_cast<int>(mat[0].size());
        vector<vector<bool>> safe(n, vector<bool>(m, false));
        queue<pair<int, int>> q;

        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < m; ++c) {
                if ((r == 0 || r == n - 1 || c == 0 || c == m - 1) && mat[r][c] == 'O') {
                    safe[r][c] = true;
                    q.emplace(r, c);
                }
            }
        }

        const int dr[4] = {-1, 1, 0, 0};
        const int dc[4] = {0, 0, -1, 1};
        while (!q.empty()) {
            auto [r, c] = q.front();
            q.pop();
            for (int k = 0; k < 4; ++k) {
                int nr = r + dr[k], nc = c + dc[k];
                if (nr >= 0 && nr < n && nc >= 0 && nc < m &&
                    mat[nr][nc] == 'O' && !safe[nr][nc]) {
                    safe[nr][nc] = true;
                    q.emplace(nr, nc);
                }
            }
        }

        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < m; ++c) {
                if (mat[r][c] == 'O' && !safe[r][c]) {
                    mat[r][c] = 'X';
                }
            }
        }
        return mat;
    }
};`,
        java: `import java.util.*;

class Solution {
    public char[][] fill(char[][] mat) {
        int n = mat.length, m = mat[0].length;
        boolean[][] safe = new boolean[n][m];
        Queue<int[]> q = new ArrayDeque<>();

        for (int r = 0; r < n; r++) {
            for (int c = 0; c < m; c++) {
                if ((r == 0 || r == n - 1 || c == 0 || c == m - 1) && mat[r][c] == 'O') {
                    safe[r][c] = true;
                    q.offer(new int[] { r, c });
                }
            }
        }

        int[] dr = { -1, 1, 0, 0 };
        int[] dc = { 0, 0, -1, 1 };
        while (!q.isEmpty()) {
            int[] cur = q.poll();
            int r = cur[0], c = cur[1];
            for (int k = 0; k < 4; k++) {
                int nr = r + dr[k], nc = c + dc[k];
                if (nr >= 0 && nr < n && nc >= 0 && nc < m &&
                    mat[nr][nc] == 'O' && !safe[nr][nc]) {
                    safe[nr][nc] = true;
                    q.offer(new int[] { nr, nc });
                }
            }
        }

        char[][] ans = new char[n][m];
        for (int r = 0; r < n; r++) {
            for (int c = 0; c < m; c++) {
                ans[r][c] = (mat[r][c] == 'O' && !safe[r][c]) ? 'X' : mat[r][c];
            }
        }
        return ans;
    }
}`,
        lineByLineNotes: [
          "In C++, `mat` is passed by value, so modifying `mat` directly returns an updated copy without mutating the caller's matrix.",
          "In Java, building a fresh `ans` array preserves the caller's `mat` cleanly.",
        ],
        equivalenceNote:
          "Both implementations identify border-reachable `'O'`s via multi-source BFS and flip all remaining `'O'`s to `'X'`.",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(N * M)",
        timeExplanation:
          "Border scan, BFS flood, and final conversion each inspect each cell at most once.",
        spaceExplanation:
          "Uses `safe[N][M]` and a BFS queue bounded by `O(N * M)`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Per-Cell Border-Reachability BFS",
          optimized: "Boundary Multi-Source BFS Preservation",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O((N * M)^2)",
          optimized: "O(N * M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N * M)",
          optimized: "O(N * M)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Tests each cell directly against the problem definition.",
          optimized: "Single linear `O(N * M)` pass; never revisits any cell.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic blowup on large `'O'` interiors.",
          optimized: "Uses `O(N * M)` visited matrix (can use `'#'` sentinel in-place if mutation is permitted).",
        },
      ],
      preferableReason:
        "Starting from the boundary `'O'`s avoids redundant searches inside enclosed regions and guarantees linear `O(N * M)` runtime.",
      tradeoffNote:
        "Using temporary marker `'#'` in-place replaces the `safe` boolean grid when in-place mutation is expected (as in LeetCode 130 `void solve`).",
    },
    takeaways: {
      keyConcept:
        "Flipping the question from 'which O's are trapped?' to 'which O's touch the border?' turns a component-classification problem into a single boundary BFS.",
      algorithmicPattern: "Reverse Boundary BFS / Connected Components",
      commonMistakes: [
        "Flipping `'O'` cells immediately on seeing `'X'` neighbors without checking whether the connected component reaches the border.",
        "Connecting `'O'`s diagonally—only 4-directional adjacency counts here.",
      ],
      edgeCases: [
        "All `'O'`s or `1 x M` / `N x 1` matrix: every `'O'` touches the border, so nothing changes.",
        "No `'O'`s at all: returns the original `'X'` matrix unchanged.",
      ],
      interviewTips: [
        "Point out the structural equivalence between Surrounded Regions (#349) and Number of Enclaves (#346).",
        "Mention the temporary sentinel `'#'` trick if asked to minimize auxiliary memory.",
      ],
      relatedProblemIds: [
        "number-of-enclaves",
        "flood-fill-algorithm",
        "number-of-islands",
      ],
    },
  },
  {
    id: "number-of-distinct-islands",
    sequenceNumber: 350,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--traversal-problems",
    topicTitle: "Traversal Problems",
    title: "Number of distinct islands",
    difficulty: "Core",
    topicTags: ["Graphs", "Arrays", "Hashing"],
    patternTags: ["Graph DFS / Connected Components"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/number-of-distinct-islands",
      leetcodeUrl: "https://leetcode.com/problems/number-of-distinct-islands/",
      tufBlogUrl: "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/number-of-distinct-islands",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given an `N x M` binary matrix `grid` where `1` represents land and `0` represents water, count the number of distinct island shapes formed by 4-directionally connected `1`s. Two islands are considered identical if and only if one can be translated (shifted without rotation or reflection) to match the other.",
      inputFormat:
        "An `N x M` binary integer matrix `grid` of `0`s and `1`s.",
      outputFormat:
        "Return an integer equal to the number of translation-unique island shapes.",
      constraints: [
        "1 <= N, M <= 500",
        "grid[i][j] is 0 or 1",
      ],
      examples: [
        {
          input: "grid = [[1, 1, 0, 0, 0], [1, 1, 0, 0, 0], [0, 0, 0, 1, 1], [0, 0, 0, 1, 1]]",
          output: "1",
          explanation:
            "Both islands are 2x2 squares with identical relative offsets [(0,0), (0,1), (1,1), (1,0)], so there is only 1 distinct island.",
        },
        {
          input: "grid = [[1, 1, 0, 1, 1], [1, 0, 0, 0, 0], [0, 0, 0, 0, 1], [1, 1, 0, 1, 1]]",
          output: "3",
          explanation:
            "There are 4 islands total; top-left and bottom-right have 3 cells in L-shapes that differ in orientation, while top-right (1x2 bar) and bottom-left (1x2 bar) share the exact same shape.",
        },
      ],
      starterSignatureNote:
        "C++: `int countDistinctIslands(vector<vector<int>>& grid)` | Java: `public int countDistinctIslands(int[][] grid)`.",
    },
    bruteForce: {
      label: "Relative Coordinate Extraction with Linear Pairwise Shape Comparison",
      intuition: {
        thinking:
          "Two islands have the same translated shape if and only if shifting both so their starting (top-leftmost) cell lands at `(0, 0)` yields the exact same list of relative `(r - r0, c - c0)` coordinates. Without hashing, we can store each distinct island's coordinate list and linearly compare every newly discovered island against all stored shapes.",
        coreIdea:
          "Traverse the grid row by row. For each unvisited `1` at `(r0, c0)`, run a fixed-order 4-directional DFS to collect relative offsets `(r - r0, c - c0)` into a vector `shape`. Linearly compare `shape` against every vector in `distinctShapes`; if no match is found, append `shape`.",
        whyItWorks:
          "Because row-major scan always enters each island at its unique top-most, left-most cell `(r0, c0)` and DFS uses a deterministic direction order, identical shapes always produce identical offset lists.",
      },
      visual: {
        title: "Translated Shape Equivalence on Example 1",
        caption: "Both 2x2 islands normalize to [(0,0), (1,0), (1,1), (0,1)], yielding 1 distinct shape.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 360,
          viewBoxHeight: 180,
          nodes: [
            { id: "a00", x: 55, y: 48, label: "0,0 -> (0,0)", highlight: "accent" },
            { id: "a01", x: 135, y: 48, label: "0,1 -> (0,1)", highlight: "success" },
            { id: "a10", x: 55, y: 128, label: "1,0 -> (1,0)", highlight: "success" },
            { id: "a11", x: 135, y: 128, label: "1,1 -> (1,1)", highlight: "success" },
            { id: "b23", x: 230, y: 48, label: "2,3 -> (0,0)", highlight: "accent" },
            { id: "b24", x: 310, y: 48, label: "2,4 -> (0,1)", highlight: "warn" },
            { id: "b33", x: 230, y: 128, label: "3,3 -> (1,0)", highlight: "warn" },
            { id: "b34", x: 310, y: 128, label: "3,4 -> (1,1)", highlight: "warn" },
          ],
          edges: [
            { from: "a00", to: "a01", highlight: true },
            { from: "a00", to: "a10", highlight: true },
            { from: "a01", to: "a11", highlight: true },
            { from: "a10", to: "a11", highlight: true },
            { from: "b23", to: "b24" },
            { from: "b23", to: "b33" },
            { from: "b24", to: "b34" },
            { from: "b33", to: "b34" },
          ],
        },
        components: [
          {
            label: "Origin Normalization",
            desc: "Subtracts `(r0, c0)` from every cell `(r, c)` in the island.",
          },
          {
            label: "Linear Shape List",
            desc: "Checks equality element-by-element against each previously stored distinct shape.",
          },
        ],
        walkthroughSteps: [
          "Row scan starts Island 1 at `(0, 0)`: DFS collects `[(0,0), (1,0), (1,1), (0,1)]`; store as unique #1.",
          "Row scan starts Island 2 at `(2, 3)`: DFS collects `[(0,0), (1,0), (1,1), (0,1)]`.",
          "Linear comparison matches unique #1 -> duplicate ignored; return `1`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `vis[N][M] = false` and an empty list `distinctShapes`.",
          "Scan `r0 = 0 .. N - 1`, `c0 = 0 .. M - 1`.",
          "When `grid[r0][c0] == 1 && !vis[r0][c0]`, run fixed-order 4-directional DFS recording `(r - r0, c - c0)` into `shape`.",
          "Compare `shape` sequentially against every entry in `distinctShapes`; if none matches, append `shape`.",
          "Return `distinctShapes.size()`.",
        ],
        pseudocode: `function countDistinctIslands(grid):
    vis = matrix(N, M, false)
    distinctShapes = []
    for r0, c0 where grid[r0][c0] == 1 and not vis[r0][c0]:
        shape = []
        dfs(r0, c0, r0, c0, shape)
        if shape not in distinctShapes:
            distinctShapes.append(shape)
    return len(distinctShapes)`,
      },
      code: {
        cpp: `#include <utility>
#include <vector>
using namespace std;

class Solution {
private:
    void dfs(int r, int c, int r0, int c0, const vector<vector<int>>& grid,
             vector<vector<bool>>& vis, vector<pair<int, int>>& shape) {
        int n = static_cast<int>(grid.size());
        int m = static_cast<int>(grid[0].size());
        vis[r][c] = true;
        shape.emplace_back(r - r0, c - c0);

        const int dr[4] = {1, 0, -1, 0};
        const int dc[4] = {0, 1, 0, -1};
        for (int k = 0; k < 4; ++k) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr >= 0 && nr < n && nc >= 0 && nc < m &&
                grid[nr][nc] == 1 && !vis[nr][nc]) {
                dfs(nr, nc, r0, c0, grid, vis, shape);
            }
        }
    }

public:
    int countDistinctIslands(vector<vector<int>>& grid) {
        int n = static_cast<int>(grid.size());
        int m = static_cast<int>(grid[0].size());
        vector<vector<bool>> vis(n, vector<bool>(m, false));
        vector<vector<pair<int, int>>> distinctShapes;

        for (int r = 0; r < n; ++r) {
            for (int c = 0; c < m; ++c) {
                if (grid[r][c] == 1 && !vis[r][c]) {
                    vector<pair<int, int>> shape;
                    dfs(r, c, r, c, grid, vis, shape);
                    bool seen = false;
                    for (const auto& existing : distinctShapes) {
                        if (existing == shape) {
                            seen = true;
                            break;
                        }
                    }
                    if (!seen) {
                        distinctShapes.push_back(std::move(shape));
                    }
                }
            }
        }
        return static_cast<int>(distinctShapes.size());
    }
};`,
        java: `import java.util.*;

class Solution {
    private static final int[] DR = { 1, 0, -1, 0 };
    private static final int[] DC = { 0, 1, 0, -1 };

    private void dfs(int r, int c, int r0, int c0, int[][] grid,
                     boolean[][] vis, List<Integer> shape) {
        vis[r][c] = true;
        shape.add(r - r0);
        shape.add(c - c0);
        for (int k = 0; k < 4; k++) {
            int nr = r + DR[k], nc = c + DC[k];
            if (nr >= 0 && nr < grid.length && nc >= 0 && nc < grid[0].length &&
                grid[nr][nc] == 1 && !vis[nr][nc]) {
                dfs(nr, nc, r0, c0, grid, vis, shape);
            }
        }
    }

    public int countDistinctIslands(int[][] grid) {
        int n = grid.length, m = grid[0].length;
        boolean[][] vis = new boolean[n][m];
        List<List<Integer>> distinctShapes = new ArrayList<>();

        for (int r = 0; r < n; r++) {
            for (int c = 0; c < m; c++) {
                if (grid[r][c] == 1 && !vis[r][c]) {
                    List<Integer> shape = new ArrayList<>();
                    dfs(r, c, r, c, grid, vis, shape);
                    boolean seen = false;
                    for (List<Integer> existing : distinctShapes) {
                        if (existing.equals(shape)) {
                            seen = true;
                            break;
                        }
                    }
                    if (!seen) {
                        distinctShapes.add(shape);
                    }
                }
            }
        }
        return distinctShapes.size();
    }
}`,
        lineByLineNotes: [
          "Flattening `(r - r0, c - c0)` into a flat `List<Integer>` in Java gives value-based `.equals()` comparison without needing a custom `Point` class.",
          "Fixed direction order `[D, R, U, L]` ensures congruent islands entered at their top-leftmost cell always emit identical coordinate sequences.",
        ],
        equivalenceNote:
          "Both implementations extract normalized coordinate sequences via identical DFS order and compare shapes linearly.",
      },
      complexity: {
        time: "O((N * M)^2)",
        space: "O(N * M)",
        timeExplanation:
          "If there are `I` distinct islands of size `S`, linear deduplication compares each new shape against up to `I` stored shapes, costing `O(I^2 * S)` up to `O((N * M)^2)` across many distinct shapes.",
        spaceExplanation:
          "Stores `vis[N][M]` and normalized coordinate lists totaling at most `O(N * M)` cells.",
      },
    },
    optimized: {
      label: "Canonical Shape Serialization in a Hash Set",
      intuition: {
        thinking:
          "Linearly comparing each island's coordinate list against every previously seen shape wastes `O(I)` comparisons per island. Serializing the relative coordinate list (or traversal path) into a canonical string lets a hash set deduplicate every island in `O(size)` amortized time.",
        coreIdea:
          "For each unvisited `'1'` at `(r0, c0)`, run an iterative 4-directional DFS (or BFS—actually iterative DFS with a stack or fixed-order DFS) that appends `(r - r0) + ',' + (c - c0) + ';'` to a shape string `sig`, and insert `sig` into a `HashSet<String>` / `unordered_set<string>`. Return `set.size()`.",
        whyItWorks:
          "Because `(r0, c0)` is always the lexicographically smallest cell of the island (row-major scan) and neighbor order is fixed, two islands have the exact same normalized cell set if and only if they generate identical signature strings.",
        bruteForceBottleneck:
          "Pairwise comparing against every stored distinct shape degrades quadratically with the number of distinct islands.",
        eliminatedWork:
          "Replaces linear list comparison over all prior shapes with `O(1)`-factor hash-set lookup.",
        techniqueUsed: "Grid DFS + Canonical Coordinate Hashing",
        comparisonWithBruteForce:
          "Reduces total runtime from `O((N * M)^2)` worst-case to linear `O(N * M)` average time.",
      },
      visual: {
        title: "Canonical Hash Signatures on Example 1",
        caption: "Both islands hash to '0,0;1,0;1,1;0,1;', so the hash set retains size 1.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 360,
          viewBoxHeight: 180,
          nodes: [
            { id: "a00", x: 55, y: 48, label: "(0,0)", sub: "sig: 0,0;", highlight: "accent" },
            { id: "a01", x: 135, y: 48, label: "(0,1)", sub: "0,1;", highlight: "success" },
            { id: "a10", x: 55, y: 128, label: "(1,0)", sub: "1,0;", highlight: "success" },
            { id: "a11", x: 135, y: 128, label: "(1,1)", sub: "1,1;", highlight: "success" },
            { id: "b23", x: 230, y: 48, label: "(2,3)->0,0", highlight: "accent" },
            { id: "b24", x: 310, y: 48, label: "(2,4)->0,1", highlight: "warn" },
            { id: "b33", x: 230, y: 128, label: "(3,3)->1,0", highlight: "warn" },
            { id: "b34", x: 310, y: 128, label: "(3,4)->1,1", highlight: "warn" },
          ],
          edges: [
            { from: "a00", to: "a10", highlight: true },
            { from: "a10", to: "a11", highlight: true },
            { from: "a11", to: "a01", highlight: true },
            { from: "b23", to: "b33" },
            { from: "b33", to: "b34" },
            { from: "b34", to: "b24" },
          ],
        },
        components: [
          {
            label: "String Signature Builder",
            desc: "Appends relative `(r - r0, c - c0)` coordinates with delimiters so `(1, 12)` never collides with `(11, 2)`.",
          },
          {
            label: "Hash Set Deduplicator",
            desc: "Hashes each island signature once in `O(islandSize)` time.",
          },
        ],
        walkthroughSteps: [
          "Flood Island 1 from `(0, 0)`: build `'0,0;1,0;1,1;0,1;'`, insert into `shapes` set (`size = 1`).",
          "Flood Island 2 from `(2, 3)`: build identical `'0,0;1,0;1,1;0,1;'`, hash-set insert finds collision -> ignored.",
          "Return `shapes.size() = 1`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `vis[N][M] = false` and an empty `HashSet<String>` `shapes`.",
          "Scan `r = 0 .. N - 1`, `c = 0 .. M - 1`.",
          "When `grid[r][c] == 1 && !vis[r][c]`, run iterative or recursive fixed-order DFS from `(r, c)` appending `'(cr - r) + \",\" + (cc - c) + \";\"'` to `sig`.",
          "Insert `sig` into `shapes`.",
          "Return `shapes.size()`.",
        ],
        pseudocode: `function countDistinctIslands(grid):
    vis = matrix(N, M, false)
    shapes = HashSet<String>()
    for r0, c0 where grid[r0][c0] == 1 and not vis[r0][c0]:
        sig = ""
        dfs(r0, c0, r0, c0, sig)
        shapes.add(sig)
    return len(shapes)`,
      },
      code: {
        cpp: `#include <stack>
#include <string>
#include <unordered_set>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    int countDistinctIslands(vector<vector<int>>& grid) {
        int n = static_cast<int>(grid.size());
        int m = static_cast<int>(grid[0].size());
        vector<vector<bool>> vis(n, vector<bool>(m, false));
        unordered_set<string> shapes;
        const int dr[4] = {1, 0, -1, 0};
        const int dc[4] = {0, 1, 0, -1};

        for (int r0 = 0; r0 < n; ++r0) {
            for (int c0 = 0; c0 < m; ++c0) {
                if (grid[r0][c0] == 1 && !vis[r0][c0]) {
                    string sig;
                    stack<pair<int, int>> st;
                    vis[r0][c0] = true;
                    st.emplace(r0, c0);

                    while (!st.empty()) {
                        auto [r, c] = st.top();
                        st.pop();
                        sig += to_string(r - r0);
                        sig.push_back(',');
                        sig += to_string(c - c0);
                        sig.push_back(';');

                        for (int k = 0; k < 4; ++k) {
                            int nr = r + dr[k], nc = c + dc[k];
                            if (nr >= 0 && nr < n && nc >= 0 && nc < m &&
                                grid[nr][nc] == 1 && !vis[nr][nc]) {
                                vis[nr][nc] = true;
                                st.emplace(nr, nc);
                            }
                        }
                    }
                    shapes.insert(std::move(sig));
                }
            }
        }
        return static_cast<int>(shapes.size());
    }
};`,
        java: `import java.util.*;

class Solution {
    public int countDistinctIslands(int[][] grid) {
        int n = grid.length, m = grid[0].length;
        boolean[][] vis = new boolean[n][m];
        Set<String> shapes = new HashSet<>();
        int[] dr = { 1, 0, -1, 0 };
        int[] dc = { 0, 1, 0, -1 };

        for (int r0 = 0; r0 < n; r0++) {
            for (int c0 = 0; c0 < m; c0++) {
                if (grid[r0][c0] == 1 && !vis[r0][c0]) {
                    StringBuilder sig = new StringBuilder();
                    Deque<int[]> st = new ArrayDeque<>();
                    vis[r0][c0] = true;
                    st.push(new int[] { r0, c0 });

                    while (!st.isEmpty()) {
                        int[] cur = st.pop();
                        int r = cur[0], c = cur[1];
                        sig.append(r - r0).append(',').append(c - c0).append(';');

                        for (int k = 0; k < 4; k++) {
                            int nr = r + dr[k], nc = c + dc[k];
                            if (nr >= 0 && nr < n && nc >= 0 && nc < m &&
                                grid[nr][nc] == 1 && !vis[nr][nc]) {
                                vis[nr][nc] = true;
                                st.push(new int[] { nr, nc });
                            }
                        }
                    }
                    shapes.add(sig.toString());
                }
            }
        }
        return shapes.size();
    }
}`,
        lineByLineNotes: [
          "Using an explicit stack avoids call-stack overflow on `500 x 500` islands while preserving deterministic traversal order.",
          "Explicit `,` and `;` delimiters prevent concatenation ambiguities across multi-digit offsets.",
        ],
        equivalenceNote:
          "Both implementations run identical iterative stack-based DFS and hash delimited relative coordinate strings.",
      },
      complexity: {
        time: "O(N * M)",
        space: "O(N * M)",
        timeExplanation:
          "Each cell is visited once (`O(N * M)`), and total string length across all island signatures inserted into the hash set is `O(N * M)`.",
        spaceExplanation:
          "Stores `vis[N][M]`, the DFS stack, and serialized signature strings bounded by `O(N * M)` total characters.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Coordinate List + Linear Pairwise Comparison",
          optimized: "Iterative Stack DFS + Canonical Hash Set",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O((N * M)^2)",
          optimized: "O(N * M)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N * M)",
          optimized: "O(N * M)",
        },
        {
          parameter: "Advantages",
          bruteForce: "No string serialization required.",
          optimized: "Linear `O(N * M)` deduplication and stack-safe on `500 x 500` grids.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic comparison slowdown when many distinct islands exist.",
          optimized: "Depends on hash function quality for signature strings.",
        },
      ],
      preferableReason:
        "Canonical Hash Set serialization deduplicates thousands of islands in linear `O(N * M)` time instead of quadratic shape comparisons.",
      tradeoffNote:
        "Direction-path encoding (`'D','R','U','L'` plus `'B'` for backtrack) produces slightly shorter strings than coordinate pairs, provided backtrack markers are included.",
    },
    takeaways: {
      keyConcept:
        "Translating every island's coordinates relative to its top-leftmost start cell `(r0, c0)` creates a canonical translation-invariant signature.",
      algorithmicPattern: "Grid DFS + Canonical Shape Hashing",
      commonMistakes: [
        "Encoding direction steps (`D, R, U, L`) WITHOUT recording backtracking (`B`), which causes distinct T-shapes and L-shapes to collide.",
        "Using 8-directional connectivity here—this problem explicitly defines islands using horizontal/vertical (4-way) connectivity.",
      ],
      edgeCases: [
        "All `0`s: returns `0`.",
        "Single-cell islands scattered across the grid: all normalize to `'0,0;'`, returning `1`.",
      ],
      interviewTips: [
        "Explain clearly why relative `(r - r0, c - c0)` coordinates are immune to the backtrack-collision bug that plagues naive direction-string encodings.",
        "Mention how you would handle rotated/reflected equivalence if asked (normalize all 8 dihedral transforms and pick lexicographically smallest).",
      ],
      relatedProblemIds: [
        "number-of-islands",
        "number-of-enclaves",
        "surrounded-regions",
      ],
    },
  },
  {
    id: "detect-a-cycle-in-an-undirected-graph",
    sequenceNumber: 351,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--cycles",
    topicTitle: "Cycles",
    title: "Detect a cycle in an undirected graph",
    difficulty: "Core",
    topicTags: ["Graphs"],
    patternTags: ["Graph DFS / Connected Components"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/detect-a-cycle-in-an-undirected-graph",
      leetcodeUrl: "https://leetcode.com/problems/course-schedule/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/detect-a-cycle-in-an-undirected-graph",
      isPremiumOnTuf: true,
    },
    statement: {
      summary:
        "Given an undirected graph with `V` vertices labeled `0` to `V - 1` represented as an adjacency list `adj` (with no self-loops), determine whether the graph contains any cycle across any of its connected components.",
      inputFormat:
        "An integer `V` and an adjacency list `adj` of size `V`, where `adj[i]` lists all vertices adjacent to vertex `i`.",
      outputFormat:
        "Return `true` if the graph contains at least one cycle, or `false` otherwise.",
      constraints: [
        "1 <= V, E <= 10^4",
        "0 <= adj[i][j] < V",
        "No self-loops exist",
      ],
      examples: [
        {
          input: "V = 6, adj = [[1, 3], [0, 2, 4], [1, 5], [0, 4], [1, 3, 5], [2, 4]]",
          output: "true",
          explanation:
            "Vertices 1 -> 2 -> 5 -> 4 -> 1 (and 0 -> 1 -> 4 -> 3 -> 0) form cycles.",
        },
        {
          input: "V = 4, adj = [[1, 2], [0], [0, 3], [2]]",
          output: "false",
          explanation:
            "The graph is a tree/path 1 - 0 - 2 - 3 with 4 vertices and 3 edges, containing no cycle.",
        },
      ],
      starterSignatureNote:
        "C++: `bool isCycle(int V, vector<int> adj[])` | Java: `public boolean isCycle(int V, List<Integer>[] adj)`.",
    },
    bruteForce: {
      label: "Edge-Removal Reachability Test",
      intuition: {
        thinking:
          "An undirected edge `(u, v)` belongs to a cycle if and only if removing `(u, v)` still leaves an alternate path connecting `u` to `v`. Testing each unique edge by temporarily skipping it during a BFS from `u` directly checks this property.",
        coreIdea:
          "Iterate through every undirected edge `(u, v)` with `u < v`. Run a BFS from `u` ignoring the direct edge between `u` and `v`; if `v` is still reachable from `u`, return `true`. If no edge produces an alternate path, return `false`.",
        whyItWorks:
          "In a cycle-free forest, every edge is a bridge whose removal disconnects its endpoints; conversely, any cycle provides at least two edge-disjoint paths between its endpoints.",
      },
      visual: {
        title: "Cycle Detection on V = 6, adj = [[1,3],[0,2,4],[1,5],[0,4],[1,3,5],[2,4]]",
        caption: "Skipping edge (1, 4) still reaches 4 from 1 via 1 -> 0 -> 3 -> 4, proving a cycle.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 360,
          viewBoxHeight: 200,
          nodes: [
            { id: "0", x: 70, y: 50, label: "0", highlight: "warn" },
            { id: "1", x: 180, y: 50, label: "1", sub: "u", highlight: "accent" },
            { id: "2", x: 290, y: 50, label: "2" },
            { id: "3", x: 70, y: 145, label: "3", highlight: "warn" },
            { id: "4", x: 180, y: 145, label: "4", sub: "v", highlight: "success" },
            { id: "5", x: 290, y: 145, label: "5" },
          ],
          edges: [
            { from: "0", to: "1", highlight: true },
            { from: "0", to: "3", highlight: true },
            { from: "3", to: "4", highlight: true },
            { from: "1", to: "4", dashed: true },
            { from: "1", to: "2" },
            { from: "2", to: "5" },
            { from: "4", to: "5" },
          ],
        },
        components: [
          {
            label: "Skipped Edge Bridge Test",
            desc: "Ignores direct edge `(u, v)` (dashed) and searches for an alternate path.",
          },
          {
            label: "Alternate Path Witness",
            desc: "`1 -> 0 -> 3 -> 4` proves `(1, 4)` closes a cycle.",
          },
        ],
        walkthroughSteps: [
          "Test edge `(0, 1)`: alternate path `0 -> 3 -> 4 -> 1` exists -> immediately returns `true`.",
          "On acyclic Example 2 (`1 - 0 - 2 - 3`), skipping any edge disconnects its endpoints -> returns `false`.",
        ],
      },
      algorithm: {
        steps: [
          "For every vertex `u` from `0` to `V - 1` and every neighbor `v` in `adj[u]` with `u < v` (or handling parallel edges by skipping only one edge occurrence):",
          "Launch a BFS from `u` with `vis[V] = false`, skipping the direct transition `(u, v)` / `(v, u)`.",
          "If the BFS reaches `v`, return `true` immediately.",
          "After testing all edges without finding an alternate path, return `false`.",
        ],
        pseudocode: `function isCycle(V, adj):
    for u from 0 to V - 1:
        for v in adj[u]:
            if u < v and reachableWithoutEdge(u, v, V, adj):
                return true
    return false`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

class Solution {
private:
    bool reachableWithoutEdge(int src, int dst, int V, vector<int> adj[]) {
        vector<bool> vis(V, false);
        queue<int> q;
        vis[src] = true;
        q.push(src);

        while (!q.empty()) {
            int cur = q.front();
            q.pop();
            if (cur == dst) return true;
            for (int nxt : adj[cur]) {
                if ((cur == src && nxt == dst) || (cur == dst && nxt == src)) {
                    continue;
                }
                if (!vis[nxt]) {
                    vis[nxt] = true;
                    q.push(nxt);
                }
            }
        }
        return false;
    }

public:
    bool isCycle(int V, vector<int> adj[]) {
        for (int u = 0; u < V; ++u) {
            for (int v : adj[u]) {
                if (u < v && reachableWithoutEdge(u, v, V, adj)) {
                    return true;
                }
            }
        }
        return false;
    }
};`,
        java: `import java.util.*;

class Solution {
    private boolean reachableWithoutEdge(int src, int dst, int V, List<Integer>[] adj) {
        boolean[] vis = new boolean[V];
        Queue<Integer> q = new ArrayDeque<>();
        vis[src] = true;
        q.offer(src);

        while (!q.isEmpty()) {
            int cur = q.poll();
            if (cur == dst) return true;
            for (int nxt : adj[cur]) {
                if ((cur == src && nxt == dst) || (cur == dst && nxt == src)) {
                    continue;
                }
                if (!vis[nxt]) {
                    vis[nxt] = true;
                    q.offer(nxt);
                }
            }
        }
        return false;
    }

    public boolean isCycle(int V, List<Integer>[] adj) {
        for (int u = 0; u < V; u++) {
            for (int v : adj[u]) {
                if (u < v && reachableWithoutEdge(u, v, V, adj)) {
                    return true;
                }
            }
        }
        return false;
    }
}`,
        lineByLineNotes: [
          "Checking `u < v` tests each undirected simple edge once rather than twice.",
          "Running a full BFS per edge costs `O(E * (V + E))`, which times out on large trees/acyclic graphs (`V, E = 10^4`).",
        ],
        equivalenceNote:
          "Both implementations test every edge `(u, v)` with `u < v` by running an edge-excluded BFS.",
      },
      complexity: {
        time: "O(E * (V + E))",
        space: "O(V)",
        timeExplanation:
          "On a cycle-free graph, all `E` edges are tested and each BFS explores up to `O(V + E)` vertices and edges.",
        spaceExplanation:
          "Uses `O(V)` for the `vis` array and BFS queue per check.",
      },
    },
    optimized: {
      label: "Multi-Component BFS with Parent Tracking",
      intuition: {
        thinking:
          "During a single BFS or DFS traversal of an undirected component, every edge either discovers a brand-new vertex or points back to a previously visited vertex. Because undirected edges are stored bidirectionally, returning to our immediate `parent` is normal—but encountering ANY other already-visited neighbor proves an alternate path (a cycle) exists.",
        coreIdea:
          "Maintain `vis[V] = false`. Loop `start = 0 .. V - 1`: when `!vis[start]`, launch a BFS storing `(node, parent)` pairs starting with `(start, -1)`. For each neighbor `nxt` of `node`: if `!vis[nxt]`, mark visited and push `(nxt, node)`; else if `nxt != parent`, return `true`.",
        whyItWorks:
          "If a graph has no cycles (a forest), the BFS tree from `start` visits each vertex once and only backtracks along the single edge to `parent`; encountering a visited `nxt != parent` witnesses a second distinct path to `nxt`, forming a cycle.",
        bruteForceBottleneck:
          "Re-running an entire BFS for every edge repeats `O(V + E)` work `E` times.",
        eliminatedWork:
          "Detects any cycle in a single global pass across all components by tracking each node's parent.",
        techniqueUsed: "Undirected BFS with Parent Pointer",
        comparisonWithBruteForce:
          "Drops runtime from `O(E * (V + E))` to optimal linear `O(V + E)`.",
      },
      visual: {
        title: "Parent-Tracked BFS Cycle Detection on Example 1",
        caption: "BFS from 0 reaches 4 via both 1->4 and 3->4: seeing visited 4 with parent=1 != 3 flags a cycle.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 360,
          viewBoxHeight: 200,
          nodes: [
            { id: "0", x: 70, y: 50, label: "0", sub: "p=-1", highlight: "accent" },
            { id: "1", x: 180, y: 50, label: "1", sub: "p=0", highlight: "warn" },
            { id: "2", x: 290, y: 50, label: "2", sub: "p=1" },
            { id: "3", x: 70, y: 145, label: "3", sub: "p=0", highlight: "warn" },
            { id: "4", x: 180, y: 145, label: "4", sub: "conflict!", highlight: "success" },
            { id: "5", x: 290, y: 145, label: "5" },
          ],
          edges: [
            { from: "0", to: "1", highlight: true },
            { from: "0", to: "3", highlight: true },
            { from: "1", to: "4", highlight: true },
            { from: "3", to: "4", highlight: true },
            { from: "1", to: "2" },
            { from: "2", to: "5" },
            { from: "4", to: "5" },
          ],
        },
        components: [
          {
            label: "Parent Pointer",
            desc: "Stores the predecessor from which `node` was first discovered so `u <-> parent` is ignored.",
          },
          {
            label: "Component Outer Loop",
            desc: "Checks every `0 .. V - 1` so cycles in disconnected components are never missed.",
          },
        ],
        walkthroughSteps: [
          "Start BFS at `(0, -1)`: mark `vis[0] = true`, enqueue `(1, 0)` and `(3, 0)`.",
          "Pop `(1, 0)`: `0` is parent (skip), mark and enqueue `(2, 1)` and `(4, 1)`.",
          "Pop `(3, 0)`: `0` is parent (skip), check neighbor `4`: `vis[4] == true` and `4 != 0` -> cycle detected, return `true`!",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `vis[V] = false`.",
          "Loop `start` from `0` to `V - 1`; if `vis[start]`, continue.",
          "Mark `vis[start] = true` and push `(start, -1)` into a queue `q`.",
          "While `q` is non-empty, pop `(u, parent)` and inspect every `v` in `adj[u]`: if `!vis[v]`, set `vis[v] = true` and push `(v, u)`; else if `v != parent`, return `true`.",
          "After all components finish with no collision, return `false`.",
        ],
        pseudocode: `function isCycle(V, adj):
    vis = array(V, false)
    for start from 0 to V - 1:
        if vis[start]: continue
        vis[start] = true
        q = queue([(start, -1)])
        while q not empty:
            (u, parent) = q.pop()
            for v in adj[u]:
                if not vis[v]:
                    vis[v] = true; q.push((v, u))
                else if v != parent:
                    return true
    return false`,
      },
      code: {
        cpp: `#include <queue>
#include <utility>
#include <vector>
using namespace std;

class Solution {
public:
    bool isCycle(int V, vector<int> adj[]) {
        vector<bool> vis(V, false);
        for (int start = 0; start < V; ++start) {
            if (vis[start]) continue;

            queue<pair<int, int>> q;
            vis[start] = true;
            q.emplace(start, -1);

            while (!q.empty()) {
                auto [u, parent] = q.front();
                q.pop();
                for (int v : adj[u]) {
                    if (!vis[v]) {
                        vis[v] = true;
                        q.emplace(v, u);
                    } else if (v != parent) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean isCycle(int V, List<Integer>[] adj) {
        boolean[] vis = new boolean[V];
        for (int start = 0; start < V; start++) {
            if (vis[start]) continue;

            Queue<int[]> q = new ArrayDeque<>();
            vis[start] = true;
            q.offer(new int[] { start, -1 });

            while (!q.isEmpty()) {
                int[] cur = q.poll();
                int u = cur[0], parent = cur[1];
                for (int v : adj[u]) {
                    if (!vis[v]) {
                        vis[v] = true;
                        q.offer(new int[] { v, u });
                    } else if (v != parent) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
}`,
        lineByLineNotes: [
          "The `else if (v != parent)` check catches both back-edges in DFS and cross-edges in BFS immediately.",
          "Using an iterative BFS queue avoids stack overflow on graphs with `V = 10^4` vertices.",
        ],
        equivalenceNote:
          "Both implementations iterate over all components and run parent-tracked BFS to detect non-parent visited neighbors.",
      },
      complexity: {
        time: "O(V + E)",
        space: "O(V)",
        timeExplanation:
          "Each vertex is enqueued once and every undirected edge is inspected at most twice across all components.",
        spaceExplanation:
          "Stores `vis[V]` and a queue of `(node, parent)` pairs bounded by `O(V)`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Edge-Removal Reachability BFS",
          optimized: "Multi-Component BFS with Parent Tracking",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(E * (V + E))",
          optimized: "O(V + E)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(V)",
          optimized: "O(V)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Directly verifies whether each edge is a cycle edge or a bridge.",
          optimized: "Single linear `O(V + E)` pass; stack-safe.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic slowdown on large acyclic forests.",
          optimized: "Assumes simple undirected edges (parallel edges require edge-ID tracking rather than vertex-parent tracking).",
        },
      ],
      preferableReason:
        "Parent-tracked BFS detects cycles across all connected components in linear `O(V + E)` time and `O(V)` space.",
      tradeoffNote:
        "Disjoint Set Union (Union-Find) also detects undirected cycles in `O(V + E * alpha(V))` when input is given as an edge list.",
    },
    takeaways: {
      keyConcept:
        "In an undirected graph, encountering any already-visited neighbor other than your immediate discovery `parent` proves a cycle exists.",
      algorithmicPattern: "Undirected Cycle Detection (BFS/DFS with Parent)",
      commonMistakes: [
        "Only checking component 0 instead of looping over all `0 .. V - 1` vertices (misses cycles in disconnected components).",
        "Applying undirected `v != parent` logic to a directed graph—directed graphs require tracking the active recursion path (`pathVis`), not just `vis` + `parent`.",
      ],
      edgeCases: [
        "Disconnected graph where component 0 is a tree and component 1 has a triangle: outer loop catches component 1.",
        "Single vertex `V = 1` with no edges: returns `false`.",
      ],
      interviewTips: [
        "Explain clearly why `vis[v] && v != parent` suffices for undirected graphs but fails for directed graphs (`0 -> 1`, `0 -> 2 -> 1` is a DAG, not a cycle).",
        "Mention DFS with `(u, parent)` and Union-Find (`find(u) == find(v)`) as two clean alternative solutions.",
      ],
      relatedProblemIds: [
        "detect-a-cycle-in-a-directed-graph",
        "bipartite-graph",
        "connected-components",
      ],
    },
  },
  {
    id: "bipartite-graph",
    sequenceNumber: 352,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--cycles",
    topicTitle: "Cycles",
    title: "Bipartite graph",
    difficulty: "Core",
    topicTags: ["Graphs"],
    patternTags: ["Graph DFS / Connected Components"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/bipartite-graph",
      leetcodeUrl: "https://leetcode.com/problems/is-graph-bipartite/",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given an undirected graph with `V` vertices numbered `0` to `V - 1` and an edge list `edges` where each `[u, v]` denotes an undirected edge, determine whether the graph is bipartite—meaning its vertices can be partitioned into two disjoint sets `A` and `B` such that every edge connects a vertex in `A` to a vertex in `B`.",
      inputFormat:
        "An integer `V` and a 2D list `edges` where each pair `[u, v]` represents an undirected edge.",
      outputFormat:
        "Return `true` if the graph is 2-colorable (bipartite), or `false` otherwise.",
      constraints: [
        "1 <= V, edges.length <= 10^4",
        "0 <= edges[i][0], edges[i][1] < V",
      ],
      examples: [
        {
          input: "V = 4, edges = [[0, 1], [0, 3], [1, 2], [2, 3]]",
          output: "true",
          explanation:
            "Vertices can be 2-colored into {0, 2} (color 0) and {1, 3} (color 1) with no same-color edge.",
        },
        {
          input: "V = 4, edges = [[0, 1], [0, 2], [0, 3], [2, 1], [3, 2]]",
          output: "false",
          explanation:
            "Vertices 0, 1, 2 form an odd cycle (triangle), making 2-coloring impossible.",
        },
      ],
      starterSignatureNote:
        "C++: `bool isBipartite(int V, vector<vector<int>> edges)` | Java: `public boolean isBipartite(int V, List<List<Integer>> edges)`.",
    },
    bruteForce: {
      label: "Direct Edge-List Scanning BFS 2-Coloring",
      intuition: {
        thinking:
          "A graph is bipartite if and only if every connected component can be colored with 2 colors (`0` and `1`) so no edge connects two same-colored nodes. Without building an adjacency list, we can color component by component via BFS, scanning the raw `edges` list at each popped vertex.",
        coreIdea:
          "Initialize `color[V] = -1`. For each uncolored vertex `start = 0 .. V - 1`, set `color[start] = 0` and push `start` into a queue. Pop `u` and scan every edge `[a, b]` in `edges`: for the neighbor `v` opposite `u`, assign `1 - color[u]` if uncolored, or return `false` if `color[v] == color[u]`.",
        whyItWorks:
          "Fixing `color[start] = 0` uniquely determines the forced 2-coloring of its entire connected component; any conflict directly proves an odd cycle exists.",
      },
      visual: {
        title: "2-Coloring Check on V = 4, edges = [[0,1],[0,3],[1,2],[2,3]]",
        caption: "Set {0, 2} receives color 0 and {1, 3} receives color 1 with zero edge conflicts.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 300,
          viewBoxHeight: 190,
          nodes: [
            { id: "0", x: 75, y: 45, label: "0 (C0)", highlight: "accent" },
            { id: "1", x: 225, y: 45, label: "1 (C1)", highlight: "success" },
            { id: "3", x: 75, y: 145, label: "3 (C1)", highlight: "success" },
            { id: "2", x: 225, y: 145, label: "2 (C0)", highlight: "accent" },
          ],
          edges: [
            { from: "0", to: "1", highlight: true },
            { from: "0", to: "3", highlight: true },
            { from: "1", to: "2", highlight: true },
            { from: "3", to: "2", highlight: true },
          ],
        },
        components: [
          {
            label: "Color Array (-1 / 0 / 1)",
            desc: "`-1` denotes unvisited; `0` and `1` represent sets `A` and `B`.",
          },
          {
            label: "Raw Edge-List Scan",
            desc: "Iterates all `E` edges for each popped vertex instead of indexing an adjacency list.",
          },
        ],
        walkthroughSteps: [
          "Start at `0`: assign `color[0] = 0`.",
          "Scan edges from `0`: assign `color[1] = 1` and `color[3] = 1`.",
          "Pop `1` and `3`: both color `2` as `0` consistently; no conflict -> return `true`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `color[V]` to `-1`.",
          "Loop `start` from `0` to `V - 1`; if `color[start] != -1`, continue.",
          "Set `color[start] = 0` and push `start` into a queue `q`.",
          "While `q` is non-empty, pop `u` and scan every edge `[a, b]` in `edges`: whenever `u` is an endpoint, check the other endpoint `v`: if `color[v] == -1`, assign `1 - color[u]` and enqueue `v`; else if `color[v] == color[u]`, return `false`.",
          "Return `true` after all components are colored cleanly.",
        ],
        pseudocode: `function isBipartite(V, edges):
    color = array(V, -1)
    for start from 0 to V - 1:
        if color[start] != -1: continue
        color[start] = 0; q = queue([start])
        while q not empty:
            u = q.pop()
            for [a, b] in edges:
                v = b if a == u else (a if b == u else -1)
                if v == -1: continue
                if color[v] == -1:
                    color[v] = 1 - color[u]; q.push(v)
                else if color[v] == color[u]:
                    return false
    return true`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    bool isBipartite(int V, vector<vector<int>> edges) {
        vector<int> color(V, -1);
        for (int start = 0; start < V; ++start) {
            if (color[start] != -1) continue;

            color[start] = 0;
            queue<int> q;
            q.push(start);

            while (!q.empty()) {
                int u = q.front();
                q.pop();
                for (const auto& e : edges) {
                    int v = -1;
                    if (e[0] == u) v = e[1];
                    else if (e[1] == u) v = e[0];
                    if (v == -1) continue;

                    if (color[v] == -1) {
                        color[v] = 1 - color[u];
                        q.push(v);
                    } else if (color[v] == color[u]) {
                        return false;
                    }
                }
            }
        }
        return true;
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean isBipartite(int V, List<List<Integer>> edges) {
        int[] color = new int[V];
        Arrays.fill(color, -1);

        for (int start = 0; start < V; start++) {
            if (color[start] != -1) continue;

            color[start] = 0;
            Queue<Integer> q = new ArrayDeque<>();
            q.offer(start);

            while (!q.isEmpty()) {
                int u = q.poll();
                for (List<Integer> e : edges) {
                    int a = e.get(0), b = e.get(1);
                    int v = (a == u) ? b : ((b == u) ? a : -1);
                    if (v == -1) continue;

                    if (color[v] == -1) {
                        color[v] = 1 - color[u];
                        q.offer(v);
                    } else if (color[v] == color[u]) {
                        return false;
                    }
                }
            }
        }
        return true;
    }
}`,
        lineByLineNotes: [
          "Checking `e[0] == u && e[1] == u` naturally handles even a self-loop (`u == v`) because `color[u] == color[u]` immediately returns `false`.",
          "Scanning `edges` inside the `while` loop requires `O(V * E)` operations on bipartite graphs.",
        ],
        equivalenceNote:
          "Both implementations run identical edge-list-scanning BFS 2-coloring across all components.",
      },
      complexity: {
        time: "O(V * E)",
        space: "O(V)",
        timeExplanation:
          "Every vertex is popped from the queue once and scans all `E` edges, giving `O(V * E)` time.",
        spaceExplanation:
          "Uses only `O(V)` space for `color` and the BFS queue.",
      },
    },
    optimized: {
      label: "Adjacency List + BFS 2-Coloring",
      intuition: {
        thinking:
          "Pre-indexing the edge list into an adjacency list lets BFS inspect only the incident neighbors of each vertex, cutting total edge checks from `V * E` down to `2E`.",
        coreIdea:
          "Build an undirected adjacency list `adj` of size `V` from `edges`. Maintain `color[V] = -1`. For every uncolored vertex `start = 0 .. V - 1`, run BFS assigning `color[v] = 1 - color[u]` to unvisited neighbors and returning `false` if any neighbor already shares `color[u]`.",
        whyItWorks:
          "Every graph without odd-length cycles is 2-colorable; BFS assigns alternating layer parities in `O(V + E)` time and catches any odd cycle immediately when an edge connects two nodes of the same color.",
        bruteForceBottleneck:
          "Scanning all `E` edges per popped node costs `O(V * E)` (`10^8` operations at `V, E = 10^4`).",
        eliminatedWork:
          "Examines each edge only twice (`u -> v` and `v -> u`) via prebuilt adjacency lists.",
        techniqueUsed: "Adjacency List + BFS Bipartite 2-Coloring",
        comparisonWithBruteForce:
          "Improves runtime from `O(V * E)` to linear `O(V + E)` using `O(V + E)` adjacency storage.",
      },
      visual: {
        title: "Adjacency List BFS 2-Coloring on Example 1",
        caption: "Each edge in adj connects opposite colors (C0 <-> C1); odd cycles fail immediately.",
        spec: {
          kind: "graph",
          directed: false,
          viewBoxWidth: 300,
          viewBoxHeight: 190,
          nodes: [
            { id: "0", x: 75, y: 45, label: "0", sub: "C0 (lvl 0)", highlight: "accent" },
            { id: "1", x: 225, y: 45, label: "1", sub: "C1 (lvl 1)", highlight: "success" },
            { id: "3", x: 75, y: 145, label: "3", sub: "C1 (lvl 1)", highlight: "success" },
            { id: "2", x: 225, y: 145, label: "2", sub: "C0 (lvl 2)", highlight: "accent" },
          ],
          edges: [
            { from: "0", to: "1", highlight: true },
            { from: "0", to: "3", highlight: true },
            { from: "1", to: "2", highlight: true },
            { from: "3", to: "2", highlight: true },
          ],
        },
        components: [
          {
            label: "Adjacency List",
            desc: "`0:[1,3], 1:[0,2], 2:[1,3], 3:[0,2]` provides `O(1)` access to each incident edge.",
          },
          {
            label: "Parity Coloring",
            desc: "Alternates `0` and `1` across BFS layers (`1 - color[u]` or `color[u] ^ 1`).",
          },
        ],
        walkthroughSteps: [
          "Build `adj` from `edges` in `O(V + E)`.",
          "BFS from `0` (`C0`) colors neighbors `1` and `3` (`C1`).",
          "Pop `1` (`C1`) -> colors `2` (`C0`); pop `3` (`C1`) -> checks `2` (`C0 != C1`); pop `2` -> all neighbors `C1 != C0`; return `true`.",
        ],
      },
      algorithm: {
        steps: [
          "Build an undirected adjacency list `adj` of size `V` from `edges`.",
          "Initialize `color[V]` to `-1`.",
          "For `start = 0` to `V - 1`: if `color[start] != -1`, skip.",
          "Set `color[start] = 0`, push `start` to `q`, and while `q` is non-empty pop `u`: for each `v` in `adj[u]`, if `color[v] == -1`, set `color[v] = color[u] ^ 1` and push `v`; else if `color[v] == color[u]`, return `false`.",
          "Return `true`.",
        ],
        pseudocode: `function isBipartite(V, edges):
    adj = buildAdjList(V, edges)
    color = array(V, -1)
    for start from 0 to V - 1:
        if color[start] != -1: continue
        color[start] = 0; q = queue([start])
        while q not empty:
            u = q.pop()
            for v in adj[u]:
                if color[v] == -1:
                    color[v] = color[u] ^ 1; q.push(v)
                else if color[v] == color[u]:
                    return false
    return true`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    bool isBipartite(int V, vector<vector<int>> edges) {
        vector<vector<int>> adj(V);
        for (const auto& e : edges) {
            adj[e[0]].push_back(e[1]);
            adj[e[1]].push_back(e[0]);
        }

        vector<int> color(V, -1);
        for (int start = 0; start < V; ++start) {
            if (color[start] != -1) continue;

            color[start] = 0;
            queue<int> q;
            q.push(start);

            while (!q.empty()) {
                int u = q.front();
                q.pop();
                for (int v : adj[u]) {
                    if (color[v] == -1) {
                        color[v] = color[u] ^ 1;
                        q.push(v);
                    } else if (color[v] == color[u]) {
                        return false;
                    }
                }
            }
        }
        return true;
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean isBipartite(int V, List<List<Integer>> edges) {
        List<List<Integer>> adj = new ArrayList<>(V);
        for (int i = 0; i < V; i++) {
            adj.add(new ArrayList<>());
        }
        for (List<Integer> e : edges) {
            int u = e.get(0), v = e.get(1);
            adj.get(u).add(v);
            adj.get(v).add(u);
        }

        int[] color = new int[V];
        Arrays.fill(color, -1);

        for (int start = 0; start < V; start++) {
            if (color[start] != -1) continue;

            color[start] = 0;
            Queue<Integer> q = new ArrayDeque<>();
            q.offer(start);

            while (!q.isEmpty()) {
                int u = q.poll();
                for (int v : adj.get(u)) {
                    if (color[v] == -1) {
                        color[v] = color[u] ^ 1;
                        q.offer(v);
                    } else if (color[v] == color[u]) {
                        return false;
                    }
                }
            }
        }
        return true;
    }
}`,
        lineByLineNotes: [
          "The bitwise XOR `color[u] ^ 1` cleanly toggles between `0` and `1`.",
          "Looping over all `start = 0 .. V - 1` handles disconnected graphs where an odd cycle hides in a separate component.",
        ],
        equivalenceNote:
          "Both implementations construct an undirected adjacency list and verify 2-colorability component by component via BFS.",
      },
      complexity: {
        time: "O(V + E)",
        space: "O(V + E)",
        timeExplanation:
          "Adjacency list construction and BFS 2-coloring each inspect every vertex once and every edge twice.",
        spaceExplanation:
          "Stores `adj` (`O(V + E)`), `color[V]`, and the BFS queue (`O(V)`).",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Edge-List Scanning BFS 2-Coloring",
          optimized: "Adjacency List + BFS 2-Coloring",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(V * E)",
          optimized: "O(V + E)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(V)",
          optimized: "O(V + E)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Does not allocate adjacency lists.",
          optimized: "Linear `O(V + E)` scaling up to `V, E = 10^4`.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic `O(V * E)` runtime on sparse large graphs.",
          optimized: "Requires `O(V + E)` memory for adjacency lists.",
        },
      ],
      preferableReason:
        "Adjacency List + BFS 2-Coloring finishes in linear `O(V + E)` time and avoids recursion-stack limits.",
      tradeoffNote:
        "A parity-tracking Union-Find (DSU) checks bipartiteness in `O(V + E * alpha(V))` time with `O(V)` space without building `adj`.",
    },
    takeaways: {
      keyConcept:
        "An undirected graph is bipartite if and only if it contains no odd-length cycle, which 2-coloring via BFS/DFS checks in `O(V + E)`.",
      algorithmicPattern: "Graph 2-Coloring (BFS / Odd-Cycle Test)",
      commonMistakes: [
        "Only running BFS from vertex `0` and returning `true` when component `1` contains a triangle.",
        "Assuming even-cycle graphs are non-bipartite—even cycles (`C_4, C_6`) ARE bipartite, only odd cycles fail.",
      ],
      edgeCases: [
        "Graph with `edges = []`: every isolated vertex gets color `0`, so it is vacuously bipartite (`true`).",
        "Self-loop `[u, u]`: odd cycle of length 1, immediately flagged `color[u] == color[u]` -> `false`.",
      ],
      interviewTips: [
        "State the graph-theory equivalence upfront: 'Bipartite <=> 2-colorable <=> No odd cycles.'",
        "Explain how DFS 2-coloring works identically, and why BFS avoids recursion overflow on long `10^4`-node paths.",
      ],
      relatedProblemIds: [
        "detect-a-cycle-in-an-undirected-graph",
        "connected-components",
        "traversal-techniques",
      ],
    },
  },
  {
    id: "topological-sort-or-kahns-algorithm",
    sequenceNumber: 353,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--cycles",
    topicTitle: "Cycles",
    title: "Topological sort or Kahn's algorithm",
    difficulty: "Core",
    topicTags: ["Graphs"],
    patternTags: ["Topological Ordering"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/topological-sort-or-kahns-algorithm",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a Directed Acyclic Graph (DAG) with `V` vertices numbered `0` to `V - 1` represented by an adjacency list `adj`, return any valid topological ordering of its vertices—a linear ordering such that for every directed edge `u -> v`, vertex `u` appears before `v`.",
      inputFormat:
        "An integer `V` and an adjacency list `adj` of size `V`, where `adj[u]` contains all vertices `v` such that there is a directed edge `u -> v`.",
      outputFormat:
        "Return an array/vector of length `V` containing a valid topological permutation of `0 .. V - 1`.",
      constraints: [
        "1 <= V <= 10^4",
        "0 <= E <= 10^4",
        "The input graph is guaranteed to be a DAG",
      ],
      examples: [
        {
          input: "V = 6, adj = [[], [], [3], [1], [0, 1], [0, 2]] (edges: 2->3, 3->1, 4->0, 4->1, 5->0, 5->2)",
          output: "[4, 5, 0, 2, 3, 1] (or [5, 4, 2, 3, 1, 0])",
          explanation:
            "Every directed edge points forward: 5 precedes 0 and 2, 2 precedes 3, 3 precedes 1, and 4 precedes 0 and 1.",
        },
        {
          input: "V = 4, adj = [[], [0], [0], [0]] (edges: 1->0, 2->0, 3->0)",
          output: "[1, 2, 3, 0] (or [3, 2, 1, 0])",
          explanation:
            "Vertices 1, 2, and 3 have no prerequisites and can appear in any order before 0.",
        },
      ],
      starterSignatureNote:
        "C++: `vector<int> topoSort(int V, vector<int> adj[])` | Java: `public int[] topoSort(int V, List<List<Integer>> adj)`.",
    },
    bruteForce: {
      label: "Repeated Zero-Indegree Vertex Scan",
      intuition: {
        thinking:
          "Any vertex with zero remaining incoming edges (indegree 0) has no unmet prerequisites and can safely be placed next in the topological order. Without a queue, we can simply recompute or scan all `V` vertices on every round to pick an unused node with indegree 0.",
        coreIdea:
          "Maintain `used[V] = false`. Repeat `V` times: compute `indegree[v]` across all remaining edges `(u -> v)` where `!used[u]`, linearly scan `0 .. V - 1` to pick the first unused vertex `u` with `indegree[u] == 0`, append `u` to `order`, and mark `used[u] = true`.",
        whyItWorks:
          "Every finite DAG always contains at least one source vertex of indegree 0; removing a source leaves another valid DAG until all `V` vertices are placed.",
      },
      visual: {
        title: "Topological Ordering on V = 6 DAG",
        caption: "Vertices 4 and 5 have indegree 0 first; removing them unlocks 0 and 2, then 3, then 1.",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 380,
          viewBoxHeight: 200,
          nodes: [
            { id: "5", x: 70, y: 45, label: "5", sub: "in=0", highlight: "accent" },
            { id: "4", x: 70, y: 145, label: "4", sub: "in=0", highlight: "accent" },
            { id: "2", x: 185, y: 45, label: "2", sub: "in=1", highlight: "warn" },
            { id: "0", x: 185, y: 145, label: "0", sub: "in=2", highlight: "warn" },
            { id: "3", x: 280, y: 45, label: "3", sub: "in=1", highlight: "success" },
            { id: "1", x: 330, y: 145, label: "1", sub: "in=2", highlight: "success" },
          ],
          edges: [
            { from: "5", to: "2", highlight: true },
            { from: "5", to: "0" },
            { from: "4", to: "0" },
            { from: "4", to: "1" },
            { from: "2", to: "3", highlight: true },
            { from: "3", to: "1", highlight: true },
          ],
        },
        components: [
          {
            label: "Used Mask",
            desc: "Tracks vertices already emitted into the topological order.",
          },
          {
            label: "Round-by-Round Indegree Scan",
            desc: "Re-evaluates remaining incoming edges across all unplaced nodes each step.",
          },
        ],
        walkthroughSteps: [
          "Round 1: `indegree[4] == 0` -> pick `4`, mark `used[4] = true`.",
          "Round 2: `indegree[5] == 0` -> pick `5`, unlocking `0` (`in=0`) and `2` (`in=0`).",
          "Rounds 3..6 pick `0`, `2`, `3`, `1` in order -> `[4, 5, 0, 2, 3, 1]`.",
        ],
      },
      algorithm: {
        steps: [
          "Initialize `used[V] = false` and an empty result list `order`.",
          "Repeat `V` rounds:",
          "Compute `indeg[V] = 0` by counting `u -> v` for every `!used[u]`.",
          "Find the first `u` in `0 .. V - 1` with `!used[u] && indeg[u] == 0`, mark `used[u] = true`, and append `u` to `order`.",
          "Return `order`.",
        ],
        pseudocode: `function topoSort(V, adj):
    used = array(V, false); order = []
    for round from 1 to V:
        indeg = array(V, 0)
        for u from 0 to V - 1 where not used[u]:
            for v in adj[u]: indeg[v] += 1
        pick u with not used[u] and indeg[u] == 0
        used[u] = true; order.append(u)
    return order`,
      },
      code: {
        cpp: `#include <vector>
using namespace std;

class Solution {
public:
    vector<int> topoSort(int V, vector<int> adj[]) {
        vector<bool> used(V, false);
        vector<int> order;
        order.reserve(V);

        for (int step = 0; step < V; ++step) {
            vector<int> indeg(V, 0);
            for (int u = 0; u < V; ++u) {
                if (used[u]) continue;
                for (int v : adj[u]) {
                    ++indeg[v];
                }
            }
            for (int u = 0; u < V; ++u) {
                if (!used[u] && indeg[u] == 0) {
                    used[u] = true;
                    order.push_back(u);
                    break;
                }
            }
        }
        return order;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] topoSort(int V, List<List<Integer>> adj) {
        boolean[] used = new boolean[V];
        int[] order = new int[V];
        int idx = 0;

        for (int step = 0; step < V; step++) {
            int[] indeg = new int[V];
            for (int u = 0; u < V; u++) {
                if (used[u]) continue;
                for (int v : adj.get(u)) {
                    indeg[v]++;
                }
            }
            for (int u = 0; u < V; u++) {
                if (!used[u] && indeg[u] == 0) {
                    used[u] = true;
                    order[idx++] = u;
                    break;
                }
            }
        }
        return order;
    }
}`,
        lineByLineNotes: [
          "Recomputing indegrees from scratch in each of `V` rounds avoids maintaining a queue at the cost of `O(V * (V + E))` time.",
          "Always picks the smallest-index ready vertex in each round, giving a deterministic topological order.",
        ],
        equivalenceNote:
          "Both implementations repeatedly recompute active indegrees and pick the lowest-index ready vertex.",
      },
      complexity: {
        time: "O(V * (V + E))",
        space: "O(V)",
        timeExplanation:
          "Each of the `V` iterations scans all remaining vertices and edges in `O(V + E)` time.",
        spaceExplanation:
          "Maintains `used[V]`, `indeg[V]`, and output array of length `V`.",
      },
    },
    optimized: {
      label: "Kahn's Algorithm (Queue + Incremental Indegree)",
      intuition: {
        thinking:
          "Recomputing indegrees from scratch every round wastes `O(V + E)` work just to decrement a handful of neighbors. If we compute `indegree` once up front and push all `indegree == 0` vertices into a queue, each popped vertex simply decrements its outgoing neighbors' indegrees and enqueues any that reach `0`.",
        coreIdea:
          "Compute `indegree[v]` for all `v` in one pass. Enqueue all `u` with `indegree[u] == 0`. While the queue is non-empty, pop `u`, append `u` to `order`, and for every `v` in `adj[u]` decrement `indegree[v]`; whenever `indegree[v]` hits `0`, push `v` into the queue.",
        whyItWorks:
          "A vertex `v` enters the queue at the exact moment all its incoming prerequisites have been emitted into `order`, guaranteeing every edge `u -> v` has `u` before `v`.",
        bruteForceBottleneck:
          "Re-scanning all `V` vertices and `E` edges `V` times takes `O(V * (V + E))` (`10^8` operations for `V = 10^4`).",
        eliminatedWork:
          "Updates only the affected outgoing neighbors of each emitted vertex incrementally in `O(1)` per edge.",
        techniqueUsed: "Kahn's Algorithm (BFS Topological Sort)",
        comparisonWithBruteForce:
          "Reduces runtime from `O(V * (V + E))` to optimal linear `O(V + E)`.",
      },
      visual: {
        title: "Kahn's Algorithm Queue Trace on V = 6 DAG",
        caption: "Queue starts with in=0 nodes [4, 5]; decrementing neighbors unlocks [0, 2], then [3], then [1].",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 380,
          viewBoxHeight: 200,
          nodes: [
            { id: "4", x: 70, y: 145, label: "4 (q0)", sub: "out #1", highlight: "accent" },
            { id: "5", x: 70, y: 45, label: "5 (q0)", sub: "out #2", highlight: "accent" },
            { id: "0", x: 185, y: 145, label: "0", sub: "2->1->0 (#3)", highlight: "warn" },
            { id: "2", x: 185, y: 45, label: "2", sub: "1->0 (#4)", highlight: "warn" },
            { id: "3", x: 280, y: 45, label: "3", sub: "1->0 (#5)", highlight: "success" },
            { id: "1", x: 330, y: 145, label: "1", sub: "2->1->0 (#6)", highlight: "success" },
          ],
          edges: [
            { from: "4", to: "0", highlight: true },
            { from: "4", to: "1" },
            { from: "5", to: "0" },
            { from: "5", to: "2", highlight: true },
            { from: "2", to: "3", highlight: true },
            { from: "3", to: "1", highlight: true },
          ],
        },
        components: [
          {
            label: "Indegree Array",
            desc: "Tracks how many unsatisfied prerequisites remain for each vertex.",
          },
          {
            label: "Zero-Indegree Queue",
            desc: "Holds vertices ready to be appended next (`[4, 5]` initially).",
          },
        ],
        walkthroughSteps: [
          "Compute `indegree = [2, 2, 1, 1, 0, 0]`; push `4` and `5` into `q`.",
          "Pop `4`: decrement `0` (`in=1`) and `1` (`in=1`). Pop `5`: decrement `0` (`in=0`, push `0`) and `2` (`in=0`, push `2`).",
          "Pop `0` -> pop `2` (unlocks `3`) -> pop `3` (unlocks `1`) -> pop `1`; return `[4, 5, 0, 2, 3, 1]`.",
        ],
      },
      algorithm: {
        steps: [
          "Compute `indeg[v]` for every vertex `v` by iterating all edges `u -> v`.",
          "Push every vertex `i` with `indeg[i] == 0` into a FIFO queue `q`.",
          "While `q` is non-empty, pop `u`, append `u` to `order`, and for every `v` in `adj[u]`, decrement `indeg[v]`; if `indeg[v] == 0`, push `v` to `q`.",
          "Return `order`.",
        ],
        pseudocode: `function topoSort(V, adj):
    indeg = array(V, 0)
    for u from 0 to V - 1:
        for v in adj[u]: indeg[v] += 1
    q = queue([i for i in 0..V-1 if indeg[i] == 0])
    order = []
    while q not empty:
        u = q.pop(); order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0: q.push(v)
    return order`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> topoSort(int V, vector<int> adj[]) {
        vector<int> indeg(V, 0);
        for (int u = 0; u < V; ++u) {
            for (int v : adj[u]) {
                ++indeg[v];
            }
        }

        queue<int> q;
        for (int i = 0; i < V; ++i) {
            if (indeg[i] == 0) {
                q.push(i);
            }
        }

        vector<int> order;
        order.reserve(V);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            order.push_back(u);
            for (int v : adj[u]) {
                if (--indeg[v] == 0) {
                    q.push(v);
                }
            }
        }
        return order;
    }
};`,
        java: `import java.util.*;

class Solution {
    public int[] topoSort(int V, List<List<Integer>> adj) {
        int[] indeg = new int[V];
        for (int u = 0; u < V; u++) {
            for (int v : adj.get(u)) {
                indeg[v]++;
            }
        }

        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < V; i++) {
            if (indeg[i] == 0) {
                q.offer(i);
            }
        }

        int[] order = new int[V];
        int idx = 0;
        while (!q.isEmpty()) {
            int u = q.poll();
            order[idx++] = u;
            for (int v : adj.get(u)) {
                if (--indeg[v] == 0) {
                    q.offer(v);
                }
            }
        }
        return order;
    }
}`,
        lineByLineNotes: [
          "Decrementing `indeg[v]` when popping `u` avoids any `visited` array because each vertex reaches `indeg[v] == 0` at most once.",
          "Notice that if the graph ever contained a cycle, `order.size() < V`—the exact foundation of Kahn's cycle detection in #354.",
        ],
        equivalenceNote:
          "Both implementations run identical Kahn's BFS topological sort with `indeg` and a FIFO queue.",
      },
      complexity: {
        time: "O(V + E)",
        space: "O(V)",
        timeExplanation:
          "Computing indegrees takes `O(V + E)`, and each vertex and directed edge is processed once in the BFS loop.",
        spaceExplanation:
          "Stores `indeg[V]`, queue up to `O(V)`, and output array of length `V`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Repeated Zero-Indegree Scan",
          optimized: "Kahn's Algorithm (Queue + Incremental Indegree)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(V * (V + E))",
          optimized: "O(V + E)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(V)",
          optimized: "O(V)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Always yields the lexicographically smallest topological sort naturally.",
          optimized: "Optimal linear `O(V + E)` time and naturally detects cycles if output size `< V`.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic slowdown on large DAGs.",
          optimized: "To get the lexicographically smallest topological sort, swap the FIFO queue for a min-heap (`O((V + E) log V)`).",
        },
      ],
      preferableReason:
        "Kahn's Algorithm computes a valid topological sort in linear `O(V + E)` time without recursion stack limits.",
      tradeoffNote:
        "DFS post-order reversal (pushing vertex to a stack after visiting all descendants, then reversing) also runs in `O(V + E)`.",
    },
    takeaways: {
      keyConcept:
        "Kahn's Algorithm peels off zero-indegree sources wave by wave using a queue, ordering every directed edge `u -> v` forward in `O(V + E)`.",
      algorithmicPattern: "Topological Sort / Kahn's BFS",
      commonMistakes: [
        "Confusing `indegree` with `outdegree`: increment `indeg[v]` for edge `u -> v`, not `indeg[u]`.",
        "Trying to run topological sort on an undirected graph—topological ordering is only defined for Directed Acyclic Graphs (DAGs).",
      ],
      edgeCases: [
        "Graph with zero edges (`E = 0`): all vertices have `indegree == 0` and any permutation `[0, 1, ..., V - 1]` is valid.",
        "Disconnected DAG components: initializing the queue with ALL `indegree == 0` nodes covers every component automatically.",
      ],
      interviewTips: [
        "Mention both Kahn's BFS (iterative, doubles as cycle detector via `count < V`) and DFS post-order stack.",
        "Point out that swapping `Queue` for a `PriorityQueue` (min-heap) produces the lexicographically smallest topological order.",
      ],
      relatedProblemIds: [
        "detect-a-cycle-in-a-directed-graph",
        "detect-a-cycle-in-an-undirected-graph",
        "connected-components",
      ],
    },
  },
  {
    id: "detect-a-cycle-in-a-directed-graph",
    sequenceNumber: 354,
    moduleOrder: 16,
    moduleSlug: "graph",
    moduleTitle: "Graphs",
    topicId: "graph--cycles",
    topicTitle: "Cycles",
    title: "Detect a cycle in a directed graph",
    difficulty: "Core",
    topicTags: ["Graphs"],
    patternTags: ["Topological Ordering"],
    source: {
      platform: "takeUforward",
      practiceUrl: "https://takeuforward.org/practice/dsa/detect-a-cycle-in-a-directed-graph",
      leetcodeUrl: "https://leetcode.com/problems/course-schedule/",
      tufBlogUrl:
        "https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/detect-a-cycle-in-a-directed-graph",
      isPremiumOnTuf: false,
    },
    statement: {
      summary:
        "Given a directed graph with `N` vertices labeled `0` to `N - 1` represented by an adjacency list `adj`, determine whether the graph contains at least one directed cycle.",
      inputFormat:
        "An integer `N` and an adjacency list `adj` of size `N`, where `adj[u]` lists all vertices `v` with a directed edge `u -> v`.",
      outputFormat:
        "Return `true` if the directed graph contains a cycle, or `false` if it is a Directed Acyclic Graph (DAG).",
      constraints: [
        "1 <= N <= 10^4",
        "adj.size() == N",
        "0 <= adj[i][j] < N",
        "1 <= sum(adj[i].size()) <= 10^4",
      ],
      examples: [
        {
          input: "N = 6, adj = [[1], [2, 5], [3], [4], [1], []]",
          output: "true",
          explanation:
            "Vertices 1 -> 2 -> 3 -> 4 -> 1 form a directed cycle.",
        },
        {
          input: "N = 4, adj = [[1, 2], [2], [], [0, 2]]",
          output: "false",
          explanation:
            "Every directed edge moves forward in topological order [3, 0, 1, 2]; no cycle exists.",
        },
      ],
      starterSignatureNote:
        "C++: `bool isCyclic(int N, vector<int> adj[])` | Java: `public boolean isCyclic(int N, List<List<Integer>> adj)`.",
    },
    bruteForce: {
      label: "Per-Vertex Self-Reachability BFS",
      intuition: {
        thinking:
          "A directed graph has a cycle if and only if at least one vertex `s` has a non-empty directed path starting at `s` and returning to `s`. Testing every vertex `0 .. N - 1` individually checks this definition directly.",
        coreIdea:
          "For each start vertex `s = 0 .. N - 1`, push all outgoing neighbors `adj[s]` into a BFS queue with `vis[N] = false`. If any outgoing walk reaches `s` again (including a self-loop `s -> s`), return `true`.",
        whyItWorks:
          "Starting the search from `adj[s]` rather than `s` enforces a path length of at least 1 edge, so reaching `s` proves a closed directed walk (cycle) exists.",
      },
      visual: {
        title: "Directed Cycle Self-Reachability on N = 6",
        caption: "Starting from s = 1 reaches 1 -> 2 -> 3 -> 4 -> 1, returning true.",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 360,
          viewBoxHeight: 200,
          nodes: [
            { id: "0", x: 55, y: 55, label: "0" },
            { id: "1", x: 145, y: 55, label: "1", sub: "start s", highlight: "accent" },
            { id: "2", x: 245, y: 55, label: "2", highlight: "warn" },
            { id: "5", x: 145, y: 155, label: "5" },
            { id: "3", x: 320, y: 110, label: "3", highlight: "warn" },
            { id: "4", x: 245, y: 155, label: "4", sub: "4->1!", highlight: "success" },
          ],
          edges: [
            { from: "0", to: "1" },
            { from: "1", to: "2", highlight: true },
            { from: "1", to: "5" },
            { from: "2", to: "3", highlight: true },
            { from: "3", to: "4", highlight: true },
            { from: "4", to: "1", highlight: true },
          ],
        },
        components: [
          {
            label: "1-Hop Seed",
            desc: "Enqueues `adj[s]` with `vis` initially false so only non-empty walks back to `s` count.",
          },
          {
            label: "Target Check (nxt == s)",
            desc: "Reaching `s` again proves a directed cycle passes through `s`.",
          },
        ],
        walkthroughSteps: [
          "Test `s = 0`: explores `1, 2, 5, 3, 4` and loops back to `1`, never returning to `0`.",
          "Test `s = 1`: seeds `2` and `5`; BFS reaches `2 -> 3 -> 4 -> 1 == s` -> returns `true`!",
        ],
      },
      algorithm: {
        steps: [
          "For each vertex `s` from `0` to `N - 1`:",
          "Initialize `vis[N] = false` and an empty queue `q`.",
          "For each `nxt` in `adj[s]`: if `nxt == s`, return `true` (self-loop); else mark `vis[nxt] = true` and push `nxt` to `q`.",
          "While `q` is non-empty, pop `u` and inspect `v` in `adj[u]`: if `v == s`, return `true`; if `!vis[v]`, set `vis[v] = true` and push `v`.",
          "If all `N` vertices finish without returning to themselves, return `false`.",
        ],
        pseudocode: `function isCyclic(N, adj):
    for s from 0 to N - 1:
        vis = array(N, false); q = queue()
        for nxt in adj[s]:
            if nxt == s: return true
            if not vis[nxt]: vis[nxt] = true; q.push(nxt)
        while q not empty:
            u = q.pop()
            for v in adj[u]:
                if v == s: return true
                if not vis[v]: vis[v] = true; q.push(v)
    return false`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    bool isCyclic(int N, vector<int> adj[]) {
        for (int s = 0; s < N; ++s) {
            vector<bool> vis(N, false);
            queue<int> q;
            for (int nxt : adj[s]) {
                if (nxt == s) return true;
                if (!vis[nxt]) {
                    vis[nxt] = true;
                    q.push(nxt);
                }
            }
            while (!q.empty()) {
                int u = q.front();
                q.pop();
                for (int v : adj[u]) {
                    if (v == s) return true;
                    if (!vis[v]) {
                        vis[v] = true;
                        q.push(v);
                    }
                }
            }
        }
        return false;
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean isCyclic(int N, List<List<Integer>> adj) {
        for (int s = 0; s < N; s++) {
            boolean[] vis = new boolean[N];
            Queue<Integer> q = new ArrayDeque<>();
            for (int nxt : adj.get(s)) {
                if (nxt == s) return true;
                if (!vis[nxt]) {
                    vis[nxt] = true;
                    q.offer(nxt);
                }
            }
            while (!q.isEmpty()) {
                int u = q.poll();
                for (int v : adj.get(u)) {
                    if (v == s) return true;
                    if (!vis[v]) {
                        vis[v] = true;
                        q.offer(v);
                    }
                }
            }
        }
        return false;
    }
}`,
        lineByLineNotes: [
          "Checking `nxt == s` catches self-loops immediately, while `vis` prevents infinite looping inside downstream cycles unreachable from `s`.",
          "Re-running BFS from every vertex costs `O(N * (N + E))` on large DAGs.",
        ],
        equivalenceNote:
          "Both implementations run identical 1-hop seeded BFS per vertex to test self-reachability.",
      },
      complexity: {
        time: "O(N * (N + E))",
        space: "O(N)",
        timeExplanation:
          "On an acyclic graph, all `N` vertices run a BFS exploring up to `O(N + E)` vertices and edges.",
        spaceExplanation:
          "Allocates `vis[N]` and a BFS queue of size `O(N)`.",
      },
    },
    optimized: {
      label: "Kahn's Algorithm (Topological Sort Completeness Check)",
      intuition: {
        thinking:
          "A directed graph is a DAG if and only if it admits a complete topological ordering of all `N` vertices. If a directed cycle exists, every node inside (or downstream of) that cycle will always retain `indegree >= 1` and will never enter Kahn's zero-indegree queue.",
        coreIdea:
          "Compute `indegree[0 .. N - 1]` in one pass and push all vertices with `indegree == 0` into a queue. Repeatedly pop `u`, increment `processed`, and decrement `indegree[v]` for each `v` in `adj[u]`, pushing `v` when `indegree[v]` reaches `0`. Return `processed != N`.",
        whyItWorks:
          "If there is no cycle, Kahn's algorithm peels every vertex (`processed == N`). Conversely, if any cycle exists, no vertex on the cycle can ever have all its incoming edges removed, so `processed < N`.",
        bruteForceBottleneck:
          "Running an independent BFS from all `N` vertices repeats `O(N + E)` traversal work `N` times.",
        eliminatedWork:
          "Checks the entire graph for cycles in a single global `O(N + E)` topological pass.",
        techniqueUsed: "Kahn's Algorithm (BFS Cycle Detection)",
        comparisonWithBruteForce:
          "Drops worst-case time from `O(N * (N + E))` to optimal linear `O(N + E)`.",
      },
      visual: {
        title: "Kahn's Algorithm Stuck at Cycle {1, 2, 3, 4} on N = 6",
        caption: "Only 0 is processed (processed=1 < 6); nodes {1, 2, 3, 4} keep indegree >= 1 and never unlock.",
        spec: {
          kind: "graph",
          directed: true,
          viewBoxWidth: 360,
          viewBoxHeight: 200,
          nodes: [
            { id: "0", x: 55, y: 55, label: "0", sub: "in=0 (popped)", highlight: "accent" },
            { id: "1", x: 145, y: 55, label: "1", sub: "in:2->1 stuck", highlight: "warn" },
            { id: "2", x: 245, y: 55, label: "2", sub: "in=1 stuck", highlight: "warn" },
            { id: "5", x: 145, y: 155, label: "5", sub: "in=1 blocked" },
            { id: "3", x: 320, y: 110, label: "3", sub: "in=1 stuck", highlight: "warn" },
            { id: "4", x: 245, y: 155, label: "4", sub: "in=1 stuck", highlight: "success" },
          ],
          edges: [
            { from: "0", to: "1" },
            { from: "1", to: "2", highlight: true },
            { from: "1", to: "5" },
            { from: "2", to: "3", highlight: true },
            { from: "3", to: "4", highlight: true },
            { from: "4", to: "1", highlight: true },
          ],
        },
        components: [
          {
            label: "Processed Counter",
            desc: "Counts how many nodes successfully reach `indegree == 0`.",
          },
          {
            label: "Trapped Cycle Core",
            desc: "Nodes `{1, 2, 3, 4}` depend cyclically on each other, leaving `processed = 1 != 6`.",
          },
        ],
        walkthroughSteps: [
          "Compute `indeg = [0, 2, 1, 1, 1, 1]`; enqueue only `0`.",
          "Pop `0` (`processed = 1`), decrement `indeg[1]` from `2` to `1` (`!= 0`, not pushed).",
          "Queue is now empty with `processed = 1 < 6` -> return `true` (cycle exists!).",
        ],
      },
      algorithm: {
        steps: [
          "Compute `indeg[N]` by incrementing `indeg[v]` for each edge `u -> v`.",
          "Push all vertices `i` with `indeg[i] == 0` into queue `q`.",
          "Initialize `processed = 0`. While `q` is non-empty, pop `u`, increment `processed`, and decrement `indeg[v]` for each `v` in `adj[u]`, pushing `v` whenever `indeg[v] == 0`.",
          "Return `processed != N`.",
        ],
        pseudocode: `function isCyclic(N, adj):
    indeg = array(N, 0)
    for u from 0 to N - 1:
        for v in adj[u]: indeg[v] += 1
    q = queue([i for i in 0..N-1 if indeg[i] == 0])
    processed = 0
    while q not empty:
        u = q.pop(); processed += 1
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0: q.push(v)
    return processed != N`,
      },
      code: {
        cpp: `#include <queue>
#include <vector>
using namespace std;

class Solution {
public:
    bool isCyclic(int N, vector<int> adj[]) {
        vector<int> indeg(N, 0);
        for (int u = 0; u < N; ++u) {
            for (int v : adj[u]) {
                ++indeg[v];
            }
        }

        queue<int> q;
        for (int i = 0; i < N; ++i) {
            if (indeg[i] == 0) {
                q.push(i);
            }
        }

        int processed = 0;
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            ++processed;
            for (int v : adj[u]) {
                if (--indeg[v] == 0) {
                    q.push(v);
                }
            }
        }
        return processed != N;
    }
};`,
        java: `import java.util.*;

class Solution {
    public boolean isCyclic(int N, List<List<Integer>> adj) {
        int[] indeg = new int[N];
        for (int u = 0; u < N; u++) {
            for (int v : adj.get(u)) {
                indeg[v]++;
            }
        }

        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < N; i++) {
            if (indeg[i] == 0) {
                q.offer(i);
            }
        }

        int processed = 0;
        while (!q.isEmpty()) {
            int u = q.poll();
            processed++;
            for (int v : adj.get(u)) {
                if (--indeg[v] == 0) {
                    q.offer(v);
                }
            }
        }
        return processed != N;
    }
}`,
        lineByLineNotes: [
          "Returning `processed != N` avoids building an unused topological array while checking cycle existence in `O(1)` extra space.",
          "Handles self-loops (`u -> u`) automatically because `indeg[u] >= 1` initially and can never drop to `0`.",
        ],
        equivalenceNote:
          "Both implementations count processed vertices in Kahn's BFS and return `processed != N`.",
      },
      complexity: {
        time: "O(N + E)",
        space: "O(N)",
        timeExplanation:
          "Indegree calculation and Kahn's queue loop visit every vertex at most once and each directed edge once.",
        spaceExplanation:
          "Uses `indeg[N]` and a BFS queue bounded by `O(N)`.",
      },
    },
    comparison: {
      rows: [
        {
          parameter: "Approach",
          bruteForce: "Per-Vertex Self-Reachability BFS",
          optimized: "Kahn's Algorithm (Topological Completeness)",
        },
        {
          parameter: "Time Complexity",
          bruteForce: "O(N * (N + E))",
          optimized: "O(N + E)",
        },
        {
          parameter: "Space Complexity",
          bruteForce: "O(N)",
          optimized: "O(N)",
        },
        {
          parameter: "Advantages",
          bruteForce: "Tests cycle membership per starting vertex directly.",
          optimized: "Linear `O(N + E)` time, stack-safe, and simultaneously solves Course Schedule.",
        },
        {
          parameter: "Limitations",
          bruteForce: "Quadratic slowdown on large DAGs.",
          optimized: "Detects cycle presence cleanly; extracting an explicit cycle path is easier with 3-color DFS.",
        },
      ],
      preferableReason:
        "Kahn's Algorithm decides directed cycle existence in optimal linear `O(N + E)` time without recursion depth risk.",
      tradeoffNote:
        "3-state DFS (`0 = unvisited`, `1 = on current path`, `2 = completely visited`) also runs in `O(N + E)` and stops immediately upon hitting a `state == 1` ancestor.",
    },
    takeaways: {
      keyConcept:
        "A directed graph has a cycle if and only if Kahn's topological sort fails to process all `N` vertices (`processed < N`).",
      algorithmicPattern: "Topological Ordering / Kahn's BFS Cycle Detection",
      commonMistakes: [
        "Using only a single `visited` boolean in directed DFS—cross-edges (`0 -> 2`, `0 -> 1 -> 2`) are NOT cycles in directed graphs.",
        "Forgetting to check self-loops (`u -> u`), which Kahn's algorithm catches automatically via `indeg[u] >= 1`.",
      ],
      edgeCases: [
        "Diamond DAG (`0->1, 0->2, 1->3, 2->3`): acyclic (`processed == 4`), returns `false`.",
        "Pure cycle (`0->1->2->0`): `indeg = [1, 1, 1]`, queue starts empty (`processed = 0 != 3`), returns `true`.",
      ],
      interviewTips: [
        "Be ready to present both Kahn's BFS (`processed != N`) and 3-state DFS (`vis + pathVis`), noting why undirected `parent` tracking does not apply.",
        "Connect directly to LeetCode 207 (Course Schedule) and 210 (Course Schedule II).",
      ],
      relatedProblemIds: [
        "topological-sort-or-kahns-algorithm",
        "detect-a-cycle-in-an-undirected-graph",
        "bipartite-graph",
      ],
    },
  },
];
