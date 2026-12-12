#include <algorithm>
#include <functional>
#include <iostream>
#include <string>
#include <vector>

using namespace std;

int main() {
    vector<string> a = {string("b"), string("A"), string("a"), string("B"), string("aa")};
    vector<string> surikiuoti = a;
    stable_sort(surikiuoti.begin(), surikiuoti.end(), greater<string>());
    cout << "[";
    for (int i = 0; i < surikiuoti.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << surikiuoti[i];
    }
    cout << "]" << "\n";
    cout << "[";
    for (int i = 0; i < a.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << a[i];
    }
    cout << "]" << "\n";
    return 0;
}
