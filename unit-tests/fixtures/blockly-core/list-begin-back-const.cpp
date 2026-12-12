#include <iostream>
#include <vector>
using namespace std;

int main(){vector<int> a={1,3};const vector<int>& b=a;cout<<a.front()<<" "<<a.back()<<" "<<b.back();return 0;}
