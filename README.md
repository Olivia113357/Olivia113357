![Olivia113357 • A pixel cat watches the moon above a lakeside cabin](./night.svg)

## Xin chào 👋

I’m exploring different areas of programming and figuring out what I enjoy building. Here’s a little puzzle hidden in my username.

### How many ways can you rearrange `113357`?

Count the original order too. Swapping identical digits doesn’t count as a new arrangement.

<details>
<summary>Hint</summary>

Start with six different digits. Now imagine you can’t tell the two ones apart. What happens when you do the same for the threes?

</details>

<details>
<summary>Show the answer</summary>

**180 arrangements.** There are 6! = 720 ways to arrange six distinct objects. Each arrangement gets counted twice for the two ones and twice again for the two threes. So we get 720 / (2 × 2) = 180.

We can check this in C++. The digits in `113357` are already sorted, so `std::next_permutation` lets us count every distinct arrangement just once.

```cpp
#include <algorithm>
#include <iostream>
#include <string>

int main() {
    std::string digits = "113357";
    int count = 0;
    do {
        ++count;
    } while (std::next_permutation(
        digits.begin(), digits.end()));

    std::cout << count << '\n';
}
```

</details>
