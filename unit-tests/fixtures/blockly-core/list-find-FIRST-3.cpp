#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

int main() {
    vector<int> a = {3, 1, 3, 2};
    auto rasta = find(a.begin(), a.end(), 3);
    int pozicija = -1;
    if (rasta != a.end()) {
        pozicija = rasta - a.begin();
    }
    cout << pozicija << "\n";
    return 0;
}
