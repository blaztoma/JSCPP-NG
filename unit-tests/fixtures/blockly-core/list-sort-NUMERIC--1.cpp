#include <algorithm>
#include <functional>
#include <iostream>
#include <vector>

using namespace std;

int main() {
    vector<int> a = {3, 1, 3, 2};
    vector<int> surikiuoti = a;
    stable_sort(surikiuoti.begin(), surikiuoti.end(), greater<int>());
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
