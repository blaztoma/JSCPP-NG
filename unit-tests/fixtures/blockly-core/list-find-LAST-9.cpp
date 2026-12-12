#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

int main() {
    vector<int> a = {3, 1, 3, 2};
    auto rasta = find(a.rbegin(), a.rend(), 9);
    int pozicija = -1;
    if (rasta != a.rend()) {
        pozicija = a.rend() - rasta - 1;
    }
    cout << pozicija << "\n";
    return 0;
}
